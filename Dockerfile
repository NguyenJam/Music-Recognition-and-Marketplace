FROM gradle:8.14.3-jdk21 AS build

WORKDIR /workspace
COPY settings.gradle build.gradle gradle.properties ./
COPY server ./server
RUN --mount=type=cache,target=/tmp/melodex-gradle \
    gradle --gradle-user-home /tmp/melodex-gradle --no-daemon :server:bootJar

FROM eclipse-temurin:21-jre

WORKDIR /app
COPY --from=build --chown=10001:10001 /workspace/server/build/libs/server-0.1.0.jar /app/melodex.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "/app/melodex.jar"]
