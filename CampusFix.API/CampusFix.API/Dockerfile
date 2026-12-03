
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY CampusFix.API/CampusFix.API/CampusFix.API.csproj CampusFix.API/CampusFix.API/

RUN dotnet restore CampusFix.API/CampusFix.API/CampusFix.API.csproj

COPY . .

WORKDIR /src/CampusFix.API/CampusFix.API

RUN dotnet publish CampusFix.API.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "CampusFix.API.dll"]
