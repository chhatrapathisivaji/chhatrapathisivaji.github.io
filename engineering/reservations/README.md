# Last-slot reservation service

Java 21, Spring Boot MVC, JUnit 5 and MockMvc. Independent reference implementation for the [browser simulation](https://chhatrapathisivaji.github.io/#playground/api). The browser never calls this service.

## Run locally

With JDK 21 and Maven 3.9+, run from this folder:

```sh
mvn test
mvn spring-boot:run -Dspring-boot.run.arguments=--server.address=127.0.0.1
```

From another terminal:

```sh
curl -i http://127.0.0.1:8080/slots/1
curl -i -H 'Content-Type: application/json' -d '{"customer":"sam","requestId":"r1"}' http://127.0.0.1:8080/slots/1/reservations
```

Repeat the POST for a replay, change the customer for a conflict or omit a field for a rejection. Restart to reset. The client supplies both identifiers, each 1–32 ASCII letters, digits, underscores or hyphens.

| Outcome | HTTP | JSON string | State |
|---|---|---|---|
| First valid booking | 201 | CREATED | Reserved |
| Same customer and key | 200 | REPLAY | Unchanged |
| Another valid booking | 409 | CONFLICT | Unchanged |
| Invalid field | 400 | INVALID | Unchanged |

## Concurrency boundary

```mermaid
flowchart LR
  A[HTTP request] --> B[SlotController]
  B --> C[SlotService synchronized reserve]
  C --> D[Validate]
  D --> E[Compare existing booking]
  E --> F[Write once or replay]
```

The critical section makes checking and setting the slot atomic within a single JVM. A 32-way concurrency test asserts exactly one creation and 31 conflicts. HTTP tests cover availability, retries, changed payloads and invalid input. Malformed JSON is rejected by Spring before field validation.

This example has no authentication, real user data or durable state. To span replicas, replace the one-slot in-memory store with a transaction and a unique slot constraint, scope request keys to an authenticated user and look up the prior result on retry.
