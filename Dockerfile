FROM node:22-alpine
WORKDIR /app
COPY server.js index.html style.css manifest.json sw.js icon.svg icon-192.png icon-512.png Super-Parkur-Tablet-Tek-Dosya.html ./
COPY js ./js
ENV PORT=3020
EXPOSE 3020
CMD ["node", "server.js"]
