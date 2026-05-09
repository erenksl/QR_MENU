<?php

namespace App\Controllers;

use Core\Request;
use App\Models\ChatbotModel;

class ChatbotController
{
    public function __construct() {}

    public function mesaj(Request $request)
    {
        $soru       = trim($request->input('soru') ?? '');
        $restoranId = (int)($request->input('restoran_id') ?? 0);
        $dil        = trim($request->input('dil') ?? 'Türkçe');

        if (empty($soru) || $restoranId <= 0) {
            return json(['success' => false, 'message' => 'Gecersiz istek.']);
        }

        $apiKey = 'AIzaSyBd1_MceKJZfKTLCcGXUTg-w6VmDY5qCrA';

        $model       = new ChatbotModel();
        $menu        = $model->getMenuOzeti($restoranId);
        $restoranAdi = $model->getRestoranAdi($restoranId);

        $menuMetni = '';
        foreach ($menu as $kategori => $urunler) {
            $menuMetni .= "{$kategori}:\n";
            foreach ($urunler as $urun) {
                $menuMetni .= "- {$urun['name']}: {$urun['price']} TL";
                if (!empty($urun['description'])) {
                    $menuMetni .= " ({$urun['description']})";
                }
                $menuMetni .= "\n";
            }
        }

        $prompt = "Sen '{$restoranAdi}' restoraninin menu asistanisin. "
            . "Sadece menüyle ilgili sorulara cevap ver. "
            . "Kullanicinin dilinde ({$dil}) kisa ve yardimci cevaplar ver.\n\n"
            . "MENU:\n{$menuMetni}\n\n"
            . "Musteri sorusu: {$soru}";

        $payload = json_encode([
            'contents' => [
                ['parts' => [['text' => $prompt]]]
            ],
            'generationConfig' => [
                'maxOutputTokens' => 500,
                'temperature' => 0.7
            ]
        ]);

        $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' . $apiKey;

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Content-Length: ' . strlen($payload)
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if (!$response || $httpCode !== 200) {
            return json([
                'success' => false,
                'message' => 'Kod:' . $httpCode . ' Hata:' . $curlError . ' Yanit:' . $response
            ]);
        }

        $result = json_decode($response, true);
        $cevap  = $result['candidates'][0]['content']['parts'][0]['text'] ?? 'Yanit alinamadi.';

        return json(['success' => true, 'cevap' => $cevap]);
    }
}