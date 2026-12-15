//VARIÁVEIS DOS ELEMENTOS
let txtBusca= document.getElementById('txtbusca')
let btnBusca= document.getElementById('btnbusca')
let cidade= document.getElementById('cidade')
let data= document.getElementById('data')
let tempoNumero= document.getElementById('tempo_numero')
let sensacao= document.getElementById('isensasao')
let umidade= document.getElementById('iumidade')
let vento= document.getElementById('ivento')
let precipitacao= document.getElementById('iprecipitacao')
let dias= document.getElementById('dias')
let horas= document.getElementById('horas')
let horaSelect= document.getElementById('por-hora_select')

let cidadePadrao= 'Porto Alegre, RS, Brasil'
let dadosTempo={}

let icones={
    0:'sunny',
    1:'partly-cloudy', 2:'partly-cloudy',
    3:'overcast',
    45:'fog', 48:'fog',
    51:'drizzle', 53:'drizzle', 55:'drizzle', 56:'drizzle', 57:'drizzle',
    61:'rain', 63:'rain', 65:'rain', 66:'rain', 67:'rain', 80:'rain', 81:'rain', 82:'rain',
    71:'snow', 73:'snow', 75:'snow', 77:'snow', 85:'snow', 86:'snow',
    95:'storm', 96:'storm', 99:'storm'
}
let descricoes={
    'sunny':'Ensolarado',
    'partly-cloudy': 'Parcialmente nublado',
    'overcast': 'Nublado',
    'fog':'Neblina',
    'drizzle':'Garoa',
    'rain':'Chuva',
    'snow':'Neve',
    'storm':'Tempestade'
}

//SELECT - 7 DIAS
function preencherDias(){
    let dataHoje= new Date()//data com o dia de hoje

    for(let i=0; i<7; i++){//laço de 7 dias
        let opcao= document.createElement('option')
        opcao.value= i
        opcao.innerText= new Intl.DateTimeFormat('pt-BR',{weekday:'long'}).format(dataHoje)
        horaSelect.appendChild(opcao)
        dataHoje.setDate(dataHoje.getDate() +1)
    }
}
//BUSCA CIDADE
async function buscarCidade(){
    let busca= txtBusca.value.trim()||cidadePadrao
    try{
        let pedir= await fetch(`https://nominatim.openstreetmap.org/search?q=${busca}&format=jsonv2&addressdetails=1&accept-language=pt-BR`)//API do OpenStreetMap
        if (!pedir.ok){//Verifica se retornou ok
            throw new Error('Status: '+pedir.status)
        }
        let locais= await pedir.json()//converte resposta JSON para obj.JS
        mostrarLocal(locais[0])
        buscarTempo(locais[0].lat, locais[0].lon)//latitude e longitude
    }
    catch(erro){
        console.log('Erro ao buscar a cidade: ', erro.message)
    }
}
//MOSTRAR LOCAL
function mostrarLocal(local){
    let endereco= local.address
    let nomeLocal= endereco.city|| endereco.town|| endereco.village|| endereco.municipality|| local.name //city,town,village,municipality,local
    let pais= endereco.country_code.toUpperCase()//transforma em maiúscula
    let hoje= new Intl.DateTimeFormat('pt-BR',{
        weekday:'long',
        day:'numeric',
        month:'short',
        year:'numeric'
    }).format(new Date())
    cidade.innerText=`${nomeLocal},${pais}`
    data.innerText=hoje
}
//BUSCAR TEMPO
async function buscarTempo(lat,lon){
    //unidades: °C, km/h, mm
    let url='https://api.open-meteo.com/v1/forecast'
    +`?latitude=${lat}&longitude=${lon}`
    +'&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m'
    '&hourly=temperature_2m,weather_code'
    '&daily=weather_code,temperature_2m_max,temperature_2m_min'
    '&temperature_unit=celsius&wind_speed_unit=kmh&precipitation_unit=mm'
    try{
        let pedir= await fetch(url)
        if(!pedir.ok){
            throw new Error('Status: '+pedir.status)
        }
        dadosTempo= await pedir.json()

        mostrarTempoAtual()
        mostrarPrevisaoDiaria()
        mostrarPrevisaoPorHora()
    }
    catch(erro){
        console.log('Erro ao buscar o tempo: ', erro.message)
    }
}
//TEMPO ATUAL
function mostrarTempoAtual(){
    let agora= dadosTempo.current
    let unidades= dadosTempo.current_units

    tempoNumero.innerText= Math.round(agora.temperature_2m)
    sensacao.innerText= Math.round(agora.apparent_temperature)
    umidade.innerText= agora.relative_humidity_2m
    vento.innerText= `${agora.wind_speed_10m}${unidades.wind_speed_10m}`
    precipitacao.innerText=`${agora.precipitation} ${unidades.precipitation}`
}
//ÍCONES DO TEMPO
function criarIcone(codigo,classe){
    let icone= icones[codigo]
    
    let img= document.createElement('img')
    img.classList.add(classe)
    img.src= `assets/imagens/icon-${icone}.webp`
    img.alt= descricoes[icone]
    img.width= 320
    img.height= 320
    return img
}
//PREVISÃO DIÁRIA
function mostrarPrevisaoDiaria(){
    let diaria= dadosTempo.daily

    dias.innerHTML= ''

    for (let i=0; i<7; i++){
        let nomeDia= new Intl.DateTimeFormat('pt-BR',{weekday:'short'}).format(new Date(diaria.time[i]))

        let iconee= criarIcone(diaria.weather_code[i], 'dia-icone')

        let dia= document.createElement('div')
        dia.classList.add('bloco','dia')

        let nome= document.createElement('p')
        nome.classList.add('dia-nome')
        nome.innerText= nomeDia

        let temp= document.createElement('div')
        temp.classList.add('dia-temp')

        let maxima= document.createElement('p')
        maxima.innerText= Math.round(diaria.temperature_2m_max[i])+'°'

        let minima= document.createElement('p')
        minima.classList.add('dia-min')
        minima.innerText= Math.round(diaria.temperature_2m_min[i]+'°')

        temp.appendChild(maxima)
        temp.appendChild(minima)

        dia.appendChild(nome)
        dia.appendChild(iconee)
        dia.appendChild(temp)
        dias.appendChild(dia)
    }
}
//PREVISÃO POR-HORA
function mostrarPrevisaoPorHora(){
    

}






//CHAMANDO FUNÇÕES
preencherDias()