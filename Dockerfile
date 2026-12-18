# BAAB som statiske filer bak nginx. Bygges av Dokploy fra repoet.
# Hvilke filer som kommer med, styres av .dockerignore; drift/ er bare
# serveroppsett og fjernes fra webroten.
FROM docker.io/library/nginx:1.30-alpine
# Nginx sine egne eksempelfiler (index.html, 50x.html) skal ikke serveres.
RUN rm -rf /usr/share/nginx/html/*
COPY drift/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html/
RUN rm -r /usr/share/nginx/html/drift
