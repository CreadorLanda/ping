#!/bin/bash

echo "🔥 Iniciando Ping Messenger..."

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale Node.js v18+ primeiro."
    exit 1
fi

# Verificar se o MongoDB está rodando
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB não está rodando. Iniciando..."
    # Tentar iniciar MongoDB (pode variar dependendo da instalação)
    if command -v systemctl &> /dev/null; then
        sudo systemctl start mongod
    elif command -v brew &> /dev/null; then
        brew services start mongodb-community
    else
        echo "⚠️  Inicie o MongoDB manualmente antes de continuar"
    fi
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm run install-all
fi

# Verificar se arquivo .env existe
if [ ! -f ".env" ]; then
    echo "⚙️  Criando arquivo .env..."
    cp .env.example .env
    echo "✅ Arquivo .env criado. Configure suas variáveis de ambiente!"
    echo "📝 Edite o arquivo .env com suas credenciais do Twilio e MongoDB"
fi

echo "🚀 Iniciando aplicação..."
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:3001"
echo ""
echo "🔥 Para parar a aplicação, pressione Ctrl+C"
echo ""

# Iniciar aplicação
npm run dev