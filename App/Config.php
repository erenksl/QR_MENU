<?php

namespace App;

use Core\Config as BaseConfig;

class Config extends BaseConfig
{
    const SITE_URL = 'http://localhost';
    const BASE_URL = 'public/';
    const ASSETS_PATH = 'assets';
    const CONTROLLER_NAMESPACE = 'App\\Controllers';
    const DEFAULT_CONTROLLER = 'Site';
    const ACTION_INDEX = 'index';
    const ACTION_404 = 'page404';
    const VIEW_PATH = __DIR__ . '/Views/';

    public static function getViewCachePath()
    {
        return dirname(__DIR__) . '/storage/views/';
    }

    public static function getPublicStoragePath()
    {
        return dirname(__DIR__) . '/storage/public/';
    }

    public static function getGlobals()
    {
        return [
            'get'     => $_GET,
            'post'    => $_POST,
            'files'   => $_FILES,
            'server'  => $_SERVER,
            'cookie'  => $_COOKIE,
            'request' => $_REQUEST
        ];
    }

    const USER_MODEL = 'User';
    const DB_TYPE = "mysql";
    const DB_CONFIG = [
        "host"     => "localhost",
        "dbname"   => "qr_menu",
        "username" => "root",
        "password" => ""
    ];

    /**
     * Claude API Key
     * console.anthropic.com adresinden alın.
     * Aldıktan sonra BURAYA_API_KEY_YAZ yazan yeri değiştirin.
     */
    const CLAUDE_API_KEY = 'AIzaSyByyXpBbUi0avOKZOkWqHUK2BGSh5OBOk0';

    public static function getMessage($rule, $field, $params, $messages = [])
    {
        return parent::getMessage($rule, $field, $params, $messages);
    }
}