import { noticias } from './noticias.js';

function criarCard(id, noticia) {
    const card = document.createElement('article');
    card.classList.add('card-noticia');
    card.dataset.id = id;

    card.innerHTML = `
        <img src="${noticia.imagem}" alt="${noticia.titulo}">
        <div class="card-conteudo">
            <span>${noticia.categoria}</span>
            <h3>${noticia.titulo}</h3>
            <p>${noticia.lugar}</p>
        </div>
    `;

    card.addEventListener('click', abrirNoticia);
    return card;
}

function abrirNoticia(event) {
    const id = event.currentTarget.dataset.id;
    window.location.href = `noticia.html?id=${id}`;
}

function renderizarNoticias() {
    const listaNoticias = document.getElementById('listaNoticias');
    if (!listaNoticias) return;

    Object.entries(noticias).forEach(([id, noticia]) => {
        const card = criarCard(id, noticia);
        listaNoticias.appendChild(card);
    });
}

function obterIdDaUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

function carregarNoticia() {
    const titulo = document.getElementById('tituloNoticia');
    if (!titulo) return;

    const id = obterIdDaUrl();
    const noticia = noticias[id];

    if (!noticia) {
        titulo.textContent = 'Notícia não encontrada';
        return;
    }

    const imagem = document.getElementById('imagemNoticia');
    if (imagem) {
        imagem.src = noticia.imagem;
        imagem.alt = noticia.titulo;
    }

    document.getElementById('tituloNoticia').textContent = noticia.titulo;
    document.getElementById('categoriaNoticia').textContent = noticia.categoria;
    document.getElementById('lugarNoticia').textContent = noticia.lugar;
    document.getElementById('textoNoticia').textContent = noticia.texto;
}

/* ===========================
   CLIMA CENTRO-OESTE
=========================== */
let indiceClimaAtual = 0;
const dadosClimaEstados = [];

const estadosCentroOeste = [
    {
        sigla: "GO",
        cidade: "Goiânia",
        latitude: -16.6864,
        longitude: -49.2643,
        elemento: "clima-goias"
    },
    {
        sigla: "MT",
        cidade: "Cuiabá",
        latitude: -15.6014,
        longitude: -56.0979,
        elemento: "clima-mt"
    },
    {
        sigla: "MS",
        cidade: "Campo Grande",
        latitude: -20.4697,
        longitude: -54.6201,
        elemento: "clima-ms"
    },
    {
        sigla: "DF",
        cidade: "Brasília",
        latitude: -15.7939,
        longitude: -47.8828,
        elemento: "clima-df"
    }
];

function traduzirClima(codigo) {
    const codigos = {
        0: "Céu limpo",
        1: "Poucas nuvens",
        2: "Parcialmente nublado",
        3: "Nublado",
        45: "Neblina",
        48: "Neblina intensa",
        51: "Garoa leve",
        53: "Garoa moderada",
        55: "Garoa forte",
        61: "Chuva leve",
        63: "Chuva moderada",
        65: "Chuva forte",
        80: "Pancadas de chuva",
        81: "Pancadas moderadas",
        82: "Pancadas fortes",
        95: "Tempestade"
    };
    return codigos[codigo] || "Indisponível";
}

function obterImagemClima(codigo) {
    if (codigo === 0) {
        return "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=1200";
    }
    if ([1, 2].includes(codigo)) {
        return "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1200";
    }
    if ([3, 45, 48].includes(codigo)) {
        return "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=1200";
    }
    if ([51,53,55,61,63,65,80,81,82].includes(codigo)) {
        return "https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1200";
    }
    if (codigo >= 95) {
        return "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1200";
    }
    return "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200";
}

function renderizarClima(estado, clima) {
    const card = document.getElementById(estado.elemento);
    if (!card) return;

    const imagem = obterImagemClima(clima.weather_code);

    card.style.backgroundImage = `url('${imagem}')`;
    card.style.backgroundSize = "cover";
    card.style.backgroundPosition = "center";
    card.style.backgroundRepeat = "no-repeat";

    card.innerHTML = `
        <div class="overlay-clima">
            <h3>${estado.sigla}</h3>
            <p>${estado.cidade}</p>
            <h2>${Math.round(clima.temperature_2m)}°C</h2>
            <span>${traduzirClima(clima.weather_code)}</span>
        </div>
    `;
}

async function buscarClima(estado) {
    try {
        const resposta = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${estado.latitude}&longitude=${estado.longitude}&current=temperature_2m,weather_code`
        );
        const dados = await resposta.json();

        dadosClimaEstados.push({
            estado,
            clima: dados.current
        });

        if (dadosClimaEstados.length === 1) {
            mostrarClimaAtual();
        }
    } catch (erro) {
        console.error(erro);
    }
}

function mostrarClimaAtual() {
    const card = document.getElementById('climaAtual');
    if (!card) return;

    const item = dadosClimaEstados[indiceClimaAtual];
    if (!item) return;

    const imagem = obterImagemClima(item.clima.weather_code);

    card.style.backgroundImage = `url('${imagem}')`;
    card.style.backgroundSize = "cover";
    card.style.backgroundPosition = "center";

    card.innerHTML = `
        <div class="overlay-clima">
            <h3>${item.estado.sigla}</h3>
            <p>${item.estado.cidade}</p>
            <h2>${Math.round(item.clima.temperature_2m)}°C</h2>
            <span>${traduzirClima(item.clima.weather_code)}</span>
        </div>
    `;
}

document.getElementById('btnAnterior')?.addEventListener('click', () => {
    indiceClimaAtual--;
    if (indiceClimaAtual < 0) {
        indiceClimaAtual = dadosClimaEstados.length - 1;
    }
    mostrarClimaAtual();
});

document.getElementById('btnProximo')?.addEventListener('click', () => {
    indiceClimaAtual++;
    if (indiceClimaAtual >= dadosClimaEstados.length) {
        indiceClimaAtual = 0;
    }
    mostrarClimaAtual();
});

function carregarClimaCentroOeste() {
    estadosCentroOeste.forEach(estado => {
        buscarClima(estado);
    });
}

function configurarMateriaPrincipal() {
    const botao = document.getElementById('btnMateriaPrincipal');
    if (!botao) return;

    botao.addEventListener('click', () => {
        window.location.href = 'noticia.html?id=1';
    });
}

document.querySelector('.botao-comidas')?.addEventListener('click', () => {
    window.location.href = 'comida.html';
});

document.querySelector('.botao-girias')?.addEventListener('click', () => {
    window.location.href = 'girias.html';
});

document.querySelector('.botao-tirinhas')?.addEventListener('click', () => {
    window.location.href = 'quadrinho.html';
});

const popupImagem = document.getElementById('popupImagem');
const imagemExpandida = document.getElementById('imagemExpandida');
const fecharPopup = document.getElementById('fecharPopup');

document.querySelectorAll('.imagem-popup').forEach(imagem => {
    imagem.addEventListener('click', () => {
        if (!popupImagem) return;
        imagemExpandida.src = imagem.dataset.img || imagem.src;
        popupImagem.style.display = 'flex';
    });
});

fecharPopup?.addEventListener('click', () => {
    popupImagem.style.display = 'none';
});

popupImagem?.addEventListener('click', event => {
    if (event.target === popupImagem) {
        popupImagem.style.display = 'none';
    }
});

document.addEventListener('DOMContentLoaded', () => {
    renderizarNoticias();
    carregarNoticia();
    carregarClimaCentroOeste();
    configurarMateriaPrincipal();
});