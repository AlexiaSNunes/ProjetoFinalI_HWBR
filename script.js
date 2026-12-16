//VARIÁVEIS
let txtBusca= document.getElementById('txtbusca') //campo de busca
let btnBusca= document.getElementById('btnbusca') //botão
let cidade= document.getElementById('cidade') //cidade
let data= document.getElementById('data') //data
let tempoNumero= document.getElementById('tempo_numero') //temperatura
let sensasao= document.getElementById('isensasao') //sensasão térmica
let umidade= document.getElementById('iumidade') //umidade
let vento= document.getElementById('ivento') //vento
let precipitacao= document.getElementById('iprecipitacao') //precipitação
let dias= document.getElementById('dias') //dias
let horas= document.getElementById('horas') //horas
let select= document.getElementById('por-hora_select') //select

let cidadePadrao= 'Porto Alegre, RS, Brasil'
let dadosTempo= {}
let icones={
    0:'sunny',
    1:'partly-cloudy',2:'partly-cloudy',
    3:'overcast',
    45:'fog',48:'fog',
    51:'drizzle',53:'drizzle',55:'drizzle',56:'drizzle',57:'drizzle',
    61:'rain',63:'rain',65:'rain',66:'rain',67:'rain',80:'rain',81:'rain',82:'rain',
    71:'snow',73:'snow',75:'snow',77:'snow',85:'snow',86:'snow',
    95:'storm',96:'storm',99:'storm'
}
let descricoes={
    'sunny':'Ensolarado',
    'partly-cloudy':'Parcialmente nublado',
    'overcast':'Nublado',
    'fog':'Neblina',
    'drizzle':'Garoa',
    'rain':'Chuva',
    'snow':'Neve',
    'storm':'Tempestade'
}
//1 - Coloca no select os nomes dos próximos 7 dias, começando por hoje
function preencherDias(){ //NÃO CARREGA
    let dataHoje= new Date() //data com dia de hoje
    for(let i=0; i<7; i++){ //laço que repete 7 vezes
        let opcao= document.createElement('option')
        opcao.value= i
        opcao.innerText= new Intl.DateTimeFormat('pt-BR', {weekday: 'long'}).format(dataHoje)
        select.appendChild(opcao)
        //avança um dia: getDate-pega o dia, setDate-muda o dia
        dataHoje.setDate(dataHoje.getDate()+1) 
    }
}
//2 - Lê o campo de busca e pede ao OpenStreetMap as coord. do lugar
async function buscarCidade(){
    let busca= txtBusca.value.trim()||cidadePadrao
    try{
        //1.pede para a API OpenStreetMap
        let pedir= await fetch(`https://nominatim.openstreetmap.org/search?q=${busca}&format=jsonv2&addressdetails=1&accept-language=pt-BR`) 
        //2.verifica se retornou ok
        if(!pedir.ok){
            throw new Error('Status: '+pedir.status)
        }
        //3.converte resposta JSON para objeto JS
        let locais= await pedir.json()
        //4.usa o primeiro lugar encontrado
        mostrarLocal(locais[0])
        buscarTempo(locais[0].lat, locais[0].lon)
    } catch(erro){
        console.log('Erro ao buscar a cidade: ', erro.message)
    }
}
//3 - Escreve o nome da cidade, país e data de hoje no cartão principal
function mostrarLocal(local){
    let endereco= local.address
    let nomeCidade= endereco.city|| endereco.town|| endereco.village|| endereco.municipality || local.name
    let nomePais= endereco.country_code.toUpperCase()
    let hoje= new Intl.DateTimeFormat('pt-BR',{
        weekday:'long', day:'numeric', month:'short', year:'numeric'
    }).format(new Date())
    cidade.innerText= `${nomeCidade}, ${nomePais}`
    data.innerText= hoje
}
//4 - Pede ao Open-Meteo o tempo atual e as previsões para as coord.
async function buscarTempo(lat,lon){
    let link= 'https://api.open-meteo.com/v1/forecast'
    +`?latitude=${lat}&longitude=${lon}`
    +'&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m'
    +'&hourly=temperature_2m,weather_code'
    +'&daily=weather_code,temperature_2m_max,temperature_2m_min'
    +'&temperature_unit=celsius&wind_speed_unit=kmh&precipitation_unit=mm'
    +'&timezone=auto'                                 //isso fica?
    try{
        //1.pede para a API Open-Meteo
        let pedir= await fetch(link)
        //2.verifica se retornou ok
        if(!pedir.ok){
            throw new Error('Status: '+pedir.status)
        }
        //3.converte resposta JSON para objeto JS
        dadosTempo= await pedir.json()
        //4.mostra os dados na tela
        mostrarTempoAtual()
        mostrarPrevisaoDiaria()
        mostrarPrevisaoPorHora()
    } catch(erro){
        console.log('Erro ao buscar o tempo: ', erro.message)
    }
}
//5 - Preenche a temperatura e os quatro blocos de condições
function mostrarTempoAtual(){
    let agora= dadosTempo.current
    let unidades= dadosTempo.current_units

    tempoNumero.innerText= Math.round(agora.temperature_2m)
    sensasao.innerText= Math.round(agora.apparent_temperature)
    umidade.innerText= agora.relative_humidity_2m
    vento.innerText= `${agora.wind_speed_10m} ${unidades.wind_speed_10m}`
    precipitacao.innerText= `${agora.precipitation} ${unidades.precipitation}` 
}
//6 - Recebe o código do tempo e devolve a imagem do ícone certo
function criarIcone(codigo,classe){
    let nomeIcones= icones[codigo]

    let img= document.createElement('img')
    img.classList.add(classe)
    img.src= `assets/imagens/icon-${nomeIcones}.webp`
    img.alt= descricoes[nomeIcones]
    img.width= 320
    img.height= 320
    return img
}
//7 - Cria os 7 cartões dos dias
function mostrarPrevisaoDiaria(){
    let diaria= dadosTempo.daily
    dias.innerHTML= ''//limpa container

    for(let i=0; i<7; i++){
        let nomeDia= new Intl.DateTimeFormat('pt-BR',{weekday:'short'}).format(new Date(diaria.time[i]))

        let dia= document.createElement('div')
        dia.classList.add('bloco','dias_semana')//dia trocado por dias_semana 

        let nome= document.createElement('p')
        nome.classList.add('dias_texto')
        nome.innerText= nomeDia

        let icone= criarIcone(diaria.weather_code[i],'dias_imagem')

        let temps= document.createElement('div')
        temps.classList.add('dias_tempmax')

        let max= document.createElement('p')
        max.innerText= Math.round(diaria.temperature_2m_max[i])+ '°'

        let min= document.createElement('p')
        min.classList.add('dias_tempmin')
        min.innerText= Math.round(diaria.temperature_2m_min[i])+ '°'

        temps.appendChild(max)
        temps.appendChild(min)

        dia.appendChild(nome)
        dia.appendChild(icone)
        dia.appendChild(temps)
        dias.appendChild(dia)
    }
}
//8 - Cria as 24 linhas das horas do dia escolhido no select
function mostrarPrevisaoPorHora(){
    let porHora= dadosTempo.hourly

    let zeroHora= 24*Number(select.value)
    horas.innerHTML= ''

    for(let h=zeroHora; h<zeroHora+24; h++){
        let hora= document.createElement('div')
        hora.classList.add('hora')

        let icone= criarIcone(porHora.weather_code[h],'hora_imagem')

        let texto= document.createElement('p')
        texto.classList.add('hora-texto')
        texto.innerText= new Date(porHora.time[h]).toLocaleString('pt-BR', {hour:'2-digit', minute:'2-digit'})

        let temp= document.createElement('p')
        temp.classList.add('hora_temperatura')
        temp.innerText= Math.round(porHora.temperature_2m[h])+ '°'

        hora.appendChild(icone)
        hora.appendChild(texto)
        hora.appendChild(temp)
        horas.appendChild(hora)
    }
}

btnBusca.addEventListener('click', buscarCidade)//ao clicar
select.addEventListener('change', mostrarPrevisaoPorHora)//ao escolher

preencherDias()
buscarCidade()