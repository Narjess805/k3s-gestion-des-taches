FROM nginx:alpine

# create non root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /usr/share/nginx/html
 
 # create necessary nginx directories and set permissions
 RUN mkdir -p /var/cache/nginx /var/run/nginx /run \
     && chown -R appuser:appgroup /usr/share/nginx/html /var/cache/nginx /var/run/nginx /run
 
 # copy static files
 COPY index.html styles.css app.js config.template.js ./
 
 # ensure non-root user can write to html directory for config generation
 RUN chown -R appuser:appgroup /usr/share/nginx/html
# generate config.js from template
CMD ["/bin/sh", "-c", "envsubst < /usr/share/nginx/html/config.template.js > /usr/share/nginx/html/config.js && nginx -g 'daemon off;'" ]

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost/ || exit 1

USER appuser