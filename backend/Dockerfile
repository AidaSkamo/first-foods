# Build stage: compile with the Maven Wrapper on a full JDK.
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -B -q package

# Run stage: just the JRE and the app, as a non-root user.
FROM eclipse-temurin:21-jre
RUN groupadd --system app && useradd --system --gid app --no-create-home app
WORKDIR /app
COPY --from=build /app/target/first-foods-backend.jar app.jar
USER app
# The host sets PORT; the app listens on it (default 8080).
ENV PORT=8080
EXPOSE 8080
# Keep memory within small free-tier instances.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
