FROM php:8.3-apache

RUN docker-php-ext-install pdo_mysql

# Folder lib/ hanya berisi fungsi bantu (di-require), tools/ berisi skrip CLI (ganti kata sandi),
# dan Dockerfile ini ikut ter-mount ke /var/www/html: semuanya tidak boleh dibuka dari browser.
RUN printf '%s\n' \
    '<Directory /var/www/html/lib>' \
    '    Require all denied' \
    '</Directory>' \
    '<Directory /var/www/html/tools>' \
    '    Require all denied' \
    '</Directory>' \
    '<Files "Dockerfile">' \
    '    Require all denied' \
    '</Files>' \
    > /etc/apache2/conf-enabled/karsa.conf \
 && printf '%s\n' \
    'session.use_strict_mode = 1' \
    'session.use_only_cookies = 1' \
    'expose_php = Off' \
    'display_errors = Off' \
    'log_errors = On' \
    > /usr/local/etc/php/conf.d/karsa.ini
