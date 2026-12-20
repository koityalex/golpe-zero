<?php
/**
 * GOLPE ZERO - Proxy de IA em PHP (api/analisar.php)
 * - Nao salva o texto analisado em banco ou log.
 * - Exige chave de API apenas no ambiente do servidor.
 * - Timeout de 10 segundos.
 * - Em caso de erro/timeout, retorna HTTP 502/503 para o front usar o motor offline.
 */

header("Content-Type: application/json; charset=UTF-8");
header("X-Content-Type-Options: nosniff");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["erro" => "Metodo nao permitido. Use POST."], JSON_UNESCAPED_UNICODE);
    exit;
}

function gz_tamanho_texto(string $texto): int {
    if (function_exists("mb_strlen")) {
        return mb_strlen($texto, "UTF-8");
    }
    return strlen($texto);
}

function gz_cortar_texto(string $texto, int $limite): string {
    if (function_exists("mb_substr")) {
        return mb_substr($texto, 0, $limite, "UTF-8");
    }
    return substr($texto, 0, $limite);
}

// Rate limit simples por IP (janela de 60s, max 20 requisicoes) usando tmp do sistema
$ip = $_SERVER["REMOTE_ADDR"] ?? "unknown";
$ipHash = hash("sha256", $ip . "|golpe-zero");
$tmpDir = sys_get_temp_dir();
$rateFile = rtrim($tmpDir, "/\\") . DIRECTORY_SEPARATOR . "gz_rl_" . $ipHash . ".json";
$agora = time();
$janela = 60;
$maxReqs = 20;

// Limpeza oportunista de arquivos antigos de rate limit (> 15 min)
if (random_int(1, 100) === 1 && is_dir($tmpDir)) {
    $arquivos = @glob(rtrim($tmpDir, "/\\") . DIRECTORY_SEPARATOR . "gz_rl_*.json");
    if (is_array($arquivos)) {
        foreach ($arquivos as $arq) {
            $mtime = @filemtime($arq);
            if ($mtime !== false && ($agora - $mtime) > 900) {
                @unlink($arq);
            }
        }
    }
}

$historico = [];
if (is_file($rateFile)) {
    $conteudoRl = @file_get_contents($rateFile);
    $decodificado = is_string($conteudoRl) ? json_decode($conteudoRl, true) : null;
    if (is_array($decodificado)) {
        foreach ($decodificado as $ts) {
            if (is_int($ts) && ($agora - $ts) < $janela) {
                $historico[] = $ts;
            }
        }
    }
}

if (count($historico) >= $maxReqs) {
    http_response_code(429);
    echo json_encode(["erro" => "Muitas analises em pouco tempo. Aguarde um instante."], JSON_UNESCAPED_UNICODE);
    exit;
}

$historico[] = $agora;
@file_put_contents($rateFile, json_encode($historico), LOCK_EX);

// Carrega .env local se existir (ex.: ambiente de teste ou configuracao na pasta)
$envPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . ".env";
if (is_file($envPath) && is_readable($envPath)) {
    $linhas = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (is_array($linhas)) {
        foreach ($linhas as $linha) {
            $linhaTrim = trim($linha);
            if ($linhaTrim === "" || str_starts_with($linhaTrim, "#") || !str_contains($linhaTrim, "=")) {
                continue;
            }
            [$chave, $valor] = explode("=", $linhaTrim, 2);
            $chave = trim($chave);
            $valor = trim($valor, " \t\n\r\0\x0B\"'");
            if ($chave !== "" && getenv($chave) === false) {
                putenv("$chave=$valor");
                $_ENV[$chave] = $valor;
            }
        }
    }
}

$apiKey = getenv("OPENAI_API_KEY") ?: ($_ENV["OPENAI_API_KEY"] ?? "");
$model = getenv("OPENAI_MODEL") ?: ($_ENV["OPENAI_MODEL"] ?? "gpt-4o-mini");

if ($apiKey === "" || $apiKey === "sua_chave_aqui") {
    http_response_code(503);
    echo json_encode(["erro" => "Chave de IA nao configurada no servidor."], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!function_exists("curl_init")) {
    http_response_code(503);
    echo json_encode(["erro" => "Extensao cURL indisponivel no servidor."], JSON_UNESCAPED_UNICODE);
    exit;
}

$rawInput = file_get_contents("php://input");
$data = is_string($rawInput) ? json_decode($rawInput, true) : null;
$texto = (is_array($data) && isset($data["texto"])) ? trim((string)$data["texto"]) : "";

if ($texto === "") {
    http_response_code(400);
    echo json_encode(["erro" => "Texto vazio para analise."], JSON_UNESCAPED_UNICODE);
    exit;
}

if (gz_tamanho_texto($texto) > 4000) {
    $texto = gz_cortar_texto($texto, 4000);
}

$systemPrompt = "Voce e um assistente de seguranca digital focado em golpes no Brasil (Pix, falso parente, falsa central, boleto falso, falso emprego, falsa loja, premio/sorteio, golpe do Pix agendado). "
    . "Analise o texto informado e responda SOMENTE em JSON valido, sem markdown e sem texto extra, exatamente neste formato: "
    . "{\"risco\": 0, \"tipo\": \"...\", \"sinais\": [{\"titulo\": \"...\", \"explicacao\": \"...\"}], \"explicacao\": \"...\", \"o_que_fazer\": [\"...\"]}. "
    . "A propriedade 'risco' deve ser um numero inteiro de 0 a 100. Use linguagem simples e acessivel para leigos e idosos.";

$payload = [
    "model" => $model,
    "temperature" => 0.2,
    "response_format" => ["type" => "json_object"],
    "messages" => [
        ["role" => "system", "content" => $systemPrompt],
        ["role" => "user", "content" => "Analise este conteudo (nao salve nada):\n" . $texto]
    ]
];

$ch = curl_init("https://api.openai.com/v1/chat/completions");
if ($ch === false) {
    http_response_code(502);
    echo json_encode(["erro" => "Falha ao inicializar requisicao de IA."], JSON_UNESCAPED_UNICODE);
    exit;
}

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json",
        "Authorization: Bearer " . $apiKey
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    CURLOPT_TIMEOUT => 10,
    CURLOPT_CONNECTTIMEOUT => 5
]);

$respostaCurl = curl_exec($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
$erroCurl = curl_error($ch);
curl_close($ch);

if ($respostaCurl === false || $erroCurl !== "" || $httpCode < 200 || $httpCode >= 300) {
    http_response_code(502);
    echo json_encode(["erro" => "Falha ao consultar servico de IA."], JSON_UNESCAPED_UNICODE);
    exit;
}

$decodedResp = json_decode($respostaCurl, true);
$conteudoJson = $decodedResp["choices"][0]["message"]["content"] ?? "";
$resultadoIa = is_string($conteudoJson) ? json_decode($conteudoJson, true) : null;

if (!is_array($resultadoIa) || !isset($resultadoIa["risco"])) {
    http_response_code(502);
    echo json_encode(["erro" => "Resposta da IA fora do formato esperado."], JSON_UNESCAPED_UNICODE);
    exit;
}

$risco = max(0, min(100, (int)round((float)$resultadoIa["risco"])));
$nivel = $risco >= 70 ? "alto" : ($risco >= 31 ? "medio" : "baixo");
$tipo = isset($resultadoIa["tipo"]) && is_string($resultadoIa["tipo"]) && trim($resultadoIa["tipo"]) !== ""
    ? trim($resultadoIa["tipo"])
    : "Analise de golpe digital";

$sinaisNormalizados = [];
if (isset($resultadoIa["sinais"]) && is_array($resultadoIa["sinais"])) {
    foreach ($resultadoIa["sinais"] as $item) {
        if (is_array($item)) {
            $titulo = trim((string)($item["titulo"] ?? "Sinal identificado"));
            $exp = trim((string)($item["explicacao"] ?? ""));
            if ($titulo !== "") {
                $sinaisNormalizados[] = ["titulo" => $titulo, "explicacao" => $exp];
            }
        } elseif (is_string($item) && trim($item) !== "") {
            $sinaisNormalizados[] = ["titulo" => trim($item), "explicacao" => ""];
        }
    }
}

$explicacao = isset($resultadoIa["explicacao"]) && is_string($resultadoIa["explicacao"]) && trim($resultadoIa["explicacao"]) !== ""
    ? trim($resultadoIa["explicacao"])
    : "Analise concluida.";

$oQueFazer = [];
if (isset($resultadoIa["o_que_fazer"]) && is_array($resultadoIa["o_que_fazer"])) {
    foreach ($resultadoIa["o_que_fazer"] as $acao) {
        if (is_string($acao) && trim($acao) !== "") {
            $oQueFazer[] = trim($acao);
        }
    }
}

echo json_encode([
    "risco" => $risco,
    "nivel" => $nivel,
    "tipo" => $tipo,
    "sinais" => $sinaisNormalizados,
    "explicacao" => $explicacao,
    "o_que_fazer" => $oQueFazer
], JSON_UNESCAPED_UNICODE);