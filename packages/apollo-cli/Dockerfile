FROM node:26-alpine@sha256:8996bb5821d62a8fd9bb27c1cb07462f3fdce6e47d640c6a881ead0b064ce216

LABEL org.opencontainers.image.source=https://github.com/GMOD/Apollo3
LABEL org.opencontainers.image.description="Apollo CLI"
# The release workflow passes the version being released
ARG APOLLO_CLI_VERSION=latest
# Retry in case the registry is still serving a cached package listing without
# the just-published version. --prefer-online makes each attempt revalidate
# instead of reusing npm's locally cached (stale) listing.
RUN for attempt in 1 2 3 4 5; do \
      npm install --global --prefer-online \
        "@apollo-annotation/cli@${APOLLO_CLI_VERSION}" && exit 0; \
      echo "npm install attempt ${attempt} failed, retrying in 15s"; \
      sleep 15; \
    done; \
    exit 1
ENV APOLLO_DISABLE_CONFIG_CREATE=1
ENTRYPOINT ["apollo"]
