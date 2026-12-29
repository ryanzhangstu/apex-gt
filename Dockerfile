FROM node:24-alpine
LABEL org.opencontainers.image.title="APEX GT multiplayer server" \
      org.opencontainers.image.source="https://github.com/ryanzhangstu/apex-gt"
WORKDIR /app
COPY index.html server.cjs ./
RUN mkdir -p /app/data && chown node:node /app/data
ENV HOST=0.0.0.0 PORT=8787 SCORE_FILE=/app/data/leaderboard.json
USER node
EXPOSE 8787
CMD ["node","server.cjs"]
