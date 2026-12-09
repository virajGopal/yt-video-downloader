FROM oven/bun:1 AS base

WORKDIR /app

RUN apt-get update && apt-get install -y 
    python3 
    ffmpeg 
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m pip install --break-system-packages -U yt-dlp

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

RUN bun run build

ENV NODE_ENV=production
ENV YTDLP_PATH=yt-dlp
ENV FFMPEG_PATH=/usr/bin

EXPOSE 3000

CMD ["bun", "run", "start"]