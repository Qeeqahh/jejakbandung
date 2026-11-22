# PocketBase (single binary) untuk core-service JejakBandung.
# Ringan untuk STB arm64/amd64: TARGETARCH diisi otomatis oleh Docker.
FROM alpine:3.22
ARG TARGETARCH
ARG PB_VERSION=0.40.5

RUN apk add --no-cache ca-certificates wget unzip \
 && wget -q "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" -O /tmp/pb.zip \
 && unzip -q /tmp/pb.zip -d /pb \
 && rm /tmp/pb.zip \
 && chmod +x /pb/pocketbase

COPY pb_hooks /pb/pb_hooks
COPY pb_migrations /pb/pb_migrations
COPY entrypoint.sh /pb/entrypoint.sh
RUN sed -i 's/\r$//' /pb/entrypoint.sh && chmod +x /pb/entrypoint.sh

VOLUME /pb_data
EXPOSE 8090
ENTRYPOINT ["/pb/entrypoint.sh"]
