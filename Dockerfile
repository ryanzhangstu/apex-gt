FROM node:24-alpine
WORKDIR /app
COPY index.html server.cjs ./
RUN mkdir -p /app/data && chown node:node /app/data
ENV HOST=0.0.0.0 PORT=8787 SCORE_FILE=/app/data/leaderboard.json
USER node
EXPOSE 8787
CMD ["node","server.cjs"]
