#####################################################################
#					 **React MERN Makefile **						
# 
# @description: This Makefile will npm install test and run the client and server.
# @last-modified: 2026-12-17
#####################################################################

# ===========
# PROJECT VARIABLES.
# ===========

HUB_USERNAME?="ayfantis53"
CLIENT_TARGET?="${HUB_USERNAME}/mern-memories-client"
SERVER_TARGET?="${HUB_USERNAME}/mern-memories-server"
NGINX_TARGET?="${HUB_USERNAME}/mern-memories-nginx"


# ===========
# TARGETS.
# ===========

# --- Testing Targets ---

# client unit testing.
client-test:
	cd client && npm install && npm test


# --- Setup Targets ---

# setup client.
client-setup:
	cd client && npm install
# setup server.
server-setup:
	cd server && npm install
# setup app.
app-setup:
	cd client && npm install && \
	cd ../server && npm install


# --- Run Targets ---

# setup client.
client:
	cd client && npm start
# setup server.
server:
	cd server && npm start
# setup app.
app:
	cd server && npm start && \
	cd ../client && npm start

# --- Docker Targets ---

# Build Docker client & server Image.
docker-build:
	docker build -t ${CLIENT_TARGET} ./client && \
	docker build -t ${SERVER_TARGET} ./server
# Push Docker client & server Image to dockerhub.
docker-push:
	docker push ${CLIENT_TARGET} && \
	docker push ${SERVER_TARGET}
# Run docker app.
docker-run:
	docker compose -f docker-compose.dev.yml up --detach
# Stop docker app.
docker-stop:
	docker compose -f docker-compose.dev.yml down


# --- Kubernetes Targets ---

# Setup k8s containers.
k8s-setup: docker-build
# Run k8s cluster.
k8s-run:
	kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.2/deploy/static/provider/cloud/deploy.yaml && \
	kubectl delete -A ValidatingWebhookConfiguration ingress-nginx-admission && \
	kubectl apply -f k8s/
# stop k8s cluster.
k8s-stop:
	kubectl delete -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.2/deploy/static/provider/cloud/deploy.yaml && \
	kubectl delete -f k8s/


# ===========
# MAINTENANCE.
# ===========

# .PHONY tells Make that 'clean' is not a physical file.
.PHONY: clean clean-all clean-docker

clean-all: clean clean-docker

# Clean up build artifacts uses .gitignore.
clean:
	git clean -fdX

docker-clean:
	docker rmi ${CLIENT_TARGET} ${SERVER_TARGET} ${NGINX_TARGET}