# Monitoring & Observability Recommendations

While your current setup includes Prometheus and Grafana for metrics, adding centralized logging and distributed tracing will significantly enhance your ability to debug microservices in a distributed environment.

## 1. Centralized Logging (Loki & Promtail)

With the new NGINX structured JSON logging and multiple backend replicas, finding logs across containers becomes challenging without aggregation.

**Recommendation:** Integrate Grafana Loki for log aggregation and Promtail to ship Docker logs.

### Implementation Steps

1.  **Add Services to `docker-compose.yml`**:
    ```yaml
      loki:
        image: grafana/loki:2.9.2
        ports:
          - "3100:3100"
        command: -config.file=/etc/loki/local-config.yaml
        networks:
          - private

      promtail:
        image: grafana/promtail:2.9.2
        volumes:
          - /var/lib/docker/containers:/var/lib/docker/containers:ro
          - /var/run/docker.sock:/var/run/docker.sock
          - ./monitoring/promtail-config.yaml:/etc/promtail/config.yml
        command: -config.file=/etc/promtail/config.yml
        networks:
          - private
    ```
2.  **Configure Promtail**: Create `monitoring/promtail-config.yaml` to scrape Docker containers and forward logs to `http://loki:3100/loki/api/v1/push`.
3.  **Grafana Setup**: In Grafana, add Loki as a data source (`http://loki:3100`).

Once configured, you can query logs in Grafana using LogQL:
`{container="nginx"} |= "request_id" | json | upstream_addr != ""`

## 2. Distributed Tracing (Jaeger / OpenTelemetry)

To trace a single request across multiple microservices (e.g., frontend -> transaction-service -> account-service), you need a distributed tracing system.

**Recommendation:** Deploy Jaeger and instrument your Node.js services with OpenTelemetry.

### Implementation Steps

1.  **Add Jaeger to `docker-compose.yml`**:
    ```yaml
      jaeger:
        image: jaegertracing/all-in-one:latest
        ports:
          - "16686:16686" # UI
          - "4317:4317"   # OTLP gRPC
        networks:
          - private
    ```
2.  **Instrument Node.js Services**:
    Install `@opentelemetry/sdk-node` and `@opentelemetry/exporter-trace-otlp-grpc`.
    Initialize tracing at the top of your `index.ts` files:
    ```typescript
    // tracing.ts
    import { NodeSDK } from '@opentelemetry/sdk-node';
    import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';

    const sdk = new NodeSDK({
      traceExporter: new OTLPTraceExporter({
        url: 'http://jaeger:4317'
      }),
      instrumentations: [/* Express, HTTP, Prisma instrumentations */]
    });
    sdk.start();
    ```
3.  **Correlate Logs and Traces**: The `$request_id` passed by NGINX (`X-Request-ID`) can be attached to logs and spans to tie the entire request lifecycle together.

By implementing Loki and Jaeger, you achieve an enterprise-grade observability stack suitable for production deployment.
