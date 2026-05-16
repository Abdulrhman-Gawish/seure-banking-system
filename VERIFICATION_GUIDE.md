# Verification & Testing Guide

This guide provides steps and commands to verify that NGINX load balancing is functioning correctly and distributing requests across backend replicas.

## 1. Verify Infrastructure Scaling

First, ensure that Docker Compose has successfully spun up the multiple replicas for the backend services.

**Command:**
```bash
docker-compose ps
```

**Expected Output:**
You should see two instances of the scaled services (e.g., `secure-banking-system-auth-service-1`, `secure-banking-system-auth-service-2`).

## 2. Test Load Balancing Distribution

We will send a burst of requests to NGINX and observe how it distributes them.

**Command (Bash/Git Bash/PowerShell):**
```bash
# Send 10 consecutive requests to the auth service
for i in {1..10}; do curl -s -k -o /dev/null -w "Request %{time_total}s\n" https://localhost/auth/health; done
```
*(If the `/auth/health` endpoint does not exist, replace it with any valid GET endpoint, like `/auth/` or just `/`)*

## 3. Verify NGINX Access Logs for Request Mapping

To prove that requests are being distributed via round-robin, we need to examine the new structured JSON logs in NGINX. 

The NGINX configuration adds the `$upstream_addr` to each log entry, which represents the exact internal IP and Port of the backend container that handled the request.

**Command to view logs:**
```bash
docker-compose logs --tail=20 nginx
```

**What to look for:**
Look at the JSON output for the `upstream_addr` field. You should see it alternating between two different internal IP addresses.

**Example Log Output:**
```json
{
  "time_local": "15/May/2026:14:00:00 +0000",
  "request_id": "a1b2c3d4e5f6g7h8",
  "remote_addr": "172.18.0.1",
  "request_method": "GET",
  "request_uri": "/auth/health",
  "status": "200",
  "request_time": "0.012",
  "upstream_addr": "172.20.0.5:3000", 
  "upstream_response_time": "0.010",
  "http_user_agent": "curl/7.81.0",
  "http_x_forwarded_for": ""
}
```
In the next log entry, the `upstream_addr` should change to the other replica (e.g., `"172.20.0.8:3000"`).

## 4. Testing Fault Tolerance (Simulating Node Failure)

You can verify high availability by simulating a container crash while sending requests.

1.  Open two terminals.
2.  In **Terminal 1**, run a continuous loop of requests:
    ```bash
    while true; do curl -s -k -o /dev/null -w "%{http_code}\n" https://localhost/auth/health; sleep 1; done
    ```
3.  In **Terminal 2**, kill one of the replicas:
    ```bash
    docker stop secure-banking-system-auth-service-1
    ```
4.  **Result**: Terminal 1 should continue returning `200 OK` without interruption. NGINX will automatically detect the failure (based on timeouts) and route all subsequent requests to the remaining healthy instance (`auth-service-2`).

## 5. Checking Request IDs

To trace a request end-to-end, capture the `X-Request-ID` from NGINX.

**Command:**
```bash
curl -i -k https://localhost/auth/health
```
*(Look for `X-Request-ID: <id>` in the response headers if your backend returns it, or grep the NGINX logs for the specific request time.)*
