<?php

namespace App\Models;

use Core\Database;

class ChatbotModel
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getMenuOzeti(int $restoranId): array
    {
        $stmt = $this->db->prepare("
            SELECT
                k.kategori_adi,
                u.productName       AS name,
                u.prodctPrice       AS price,
                u.prodctDescription AS description
            FROM kategoriler k
            LEFT JOIN urunler u
                ON u.productCategoryId = k.id
                AND u.prodctStatus = 'aktif'
            WHERE k.restoran_id = :restoran_id
              AND k.durum = 'aktif'
            ORDER BY k.created_at ASC, u.created_at ASC
        ");
        $stmt->bindParam(':restoran_id', $restoranId, \PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll(\PDO::FETCH_ASSOC);

        $menu = [];
        foreach ($rows as $row) {
            $kat = $row['kategori_adi'];
            if (!isset($menu[$kat])) $menu[$kat] = [];
            if (!empty($row['name'])) {
                $menu[$kat][] = [
                    'name'        => $row['name'],
                    'price'       => $row['price'],
                    'description' => $row['description'] ?? ''
                ];
            }
        }
        return $menu;
    }

    public function getRestoranAdi(int $restoranId): string
    {
        $stmt = $this->db->prepare("SELECT name FROM restoranlar WHERE id = :id LIMIT 1");
        $stmt->bindParam(':id', $restoranId, \PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchColumn() ?: 'Restoran';
    }
}