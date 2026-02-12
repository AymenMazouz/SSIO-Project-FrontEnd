# Étape 1 : build de l'application
FROM node:20-alpine AS build

# Crée le dossier de travail
WORKDIR /app

# Copie package.json et package-lock.json
COPY package*.json ./

# Installe les dépendances
RUN npm install

# Copie tout le code
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Build de l'application React pour production
RUN npm run build

# Étape 2 : serveur Nginx pour servir le build
FROM nginx:alpine

# Copie le build React dans le dossier nginx
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf 

# Copie le fichier de configuration Nginx (optionnel, pour SPA)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose le port 80
EXPOSE 80

# Démarre Nginx
CMD ["nginx", "-g", "daemon off;"]