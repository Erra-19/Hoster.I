#!/bin/bash
php-fpm -D

php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force

php artisan queue:work --timeout=120 --tries=3 --daemon &

nginx -g "daemon off;"
