
FROM php:8.2-apache

# Instalar el controlador de PostgreSQL.
RUN apt-get update \
    && apt-get install -y libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

# Configurar Apache.
RUN a2enmod rewrite \
    && sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf

COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html

# Copiar los archivos necesarios de la aplicación.
COPY api/ ./api/
COPY app/ ./app/
COPY recursos/ ./recursos/

COPY index.html producto.html carrito.html login.html cliente.html ./

# Mantener el panel administrativo protegido.
COPY admin.html /var/www/private/admin.html
COPY docker/admin-gate.php ./admin-gate.php

# Configuración de PHP para producción.
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

EXPOSE 10000

CMD ["apache2-foreground"]
