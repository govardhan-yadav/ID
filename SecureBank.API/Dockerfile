FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["src/SecureBank.API/SecureBank.API.csproj", "src/SecureBank.API/"]
COPY ["src/SecureBank.Application/SecureBank.Application.csproj", "src/SecureBank.Application/"]
COPY ["src/SecureBank.Domain/SecureBank.Domain.csproj", "src/SecureBank.Domain/"]
COPY ["src/SecureBank.Infrastructure/SecureBank.Infrastructure.csproj", "src/SecureBank.Infrastructure/"]
RUN dotnet restore "src/SecureBank.API/SecureBank.API.csproj"
COPY . .
WORKDIR "/src/src/SecureBank.API"
RUN dotnet build "SecureBank.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "SecureBank.API.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SecureBank.API.dll"]
