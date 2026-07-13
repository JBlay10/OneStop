//making the variables for api look up
var pastSearches = JSON.parse(localStorage.getItem("pastSearches")) || []
var city = ""
var tempUnit = localStorage.getItem("tempUnit") || "F"

// raw (Kelvin) values from the last successful weather lookup, kept around
// so the unit toggle can re-render without re-fetching
var lastWeather = null

stateOptions = [ 'AL', 'AK', 'AS', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DC', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY' ];
     for (var i = 0; i < stateOptions.length; i++ ) {
     $('<option/>').val(stateOptions[i]).html(stateOptions[i]).appendTo('#stateSelect');
     }

//converts Kelvin to the currently selected unit, rounded to a whole number
function formatTemp(kelvin) {
  var value = tempUnit === "C" ? (kelvin - 273.15) : ((kelvin - 273.15) * 1.8 + 32);
  return Math.trunc(value) + "°" + tempUnit;
}

//re-renders the weather boxes from the last fetched data using the current unit
function renderWeather() {
  if (!lastWeather) { return; }

  $('#curTemp').text('Temp: ' + formatTemp(lastWeather.currentTempK));
  $('#curHum').text('Humidity: ' + lastWeather.currentHum + '%');

  lastWeather.forecast.forEach(function (day, index) {
    $('#date' + index).text(day.date);
    $('#dayMin' + index).text('Daily Min: ' + formatTemp(day.minK));
    $('#dayMax' + index).text('Daily Max: ' + formatTemp(day.maxK));
    $('#dayHum' + index).text('Humidity: ' + day.hum + '%');
  });
}

function setFormError(message) {
  $('#formError').text(message || '');
}

function setWeatherStatus(message) {
  $('#curTemp').text(message);
  $('#curHum').text('');
}

function setGasStatus(message) {
  $('#gasPrice').text(message);
  $('#midGrade').text('');
  $('#premiumPrice').text('');
  $('#dieselPrice').text('');
}

function setSearchInFlight(inFlight) {
  $('#searchBtn').prop('disabled', inFlight);
  $('#searchBtn').text(inFlight ? 'Searching...' : 'Search city');
}

function addPastSearch(entry) {
  pastSearches.push(entry)
  localStorage.setItem("pastSearches", JSON.stringify(pastSearches))
  renderPastSearches()
}

function removePastSearch(id) {
  pastSearches = pastSearches.filter(function (entry) { return entry.id !== id; })
  localStorage.setItem("pastSearches", JSON.stringify(pastSearches))
  renderPastSearches()
}

function renderPastSearches() {
  var list = $('#pastSearch')
  list.empty()
  pastSearches.forEach(function (entry) {
    var label = entry.city
    if (entry.state) { label += ", " + entry.state }
    if (entry.gasPrice) { label += " - $" + entry.gasPrice }

    var item = $('<li/>').text(label)
    var removeBtn = $('<button/>')
      .attr('type', 'button')
      .addClass('remove-search')
      .attr('aria-label', 'Remove ' + label)
      .text('x')
      .on('click', function () { removePastSearch(entry.id) })

    item.append(removeBtn)
    list.append(item)
  })
}

//saves the user input for city and state to localStorage, pulls current + forecast weather
function saveCity(){
  setFormError("")
  city = $("#cityInput").val().trim()

  if (!city) {
    setFormError("Please enter a city.")
    return
  }

  setSearchInFlight(true)
  setWeatherStatus("Loading weather...")

    //calling the API and what data to input
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_KEY}`)
    .then((response) => {
      if (!response.ok) { throw new Error("City not found (" + response.status + ")") }
      return response.json()
    })
    .then((data) => {
   //pulling selected data
    var currentTempK = data['main']['temp']
    var currentHum = Math.trunc(data['main']['humidity'])
    var currentLat = data['coord']['lat']
    var currentLon = data['coord']['lon']

    return fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${currentLat}&lon=${currentLon}&appid=${OPENWEATHER_KEY}&exclude=minutely,hourly`)
    .then(response => {
      if (!response.ok) { throw new Error("Forecast unavailable (" + response.status + ")") }
      return response.json()
    })
    .then(data => {
      var forecast = []
// forecast loop pulling next 5 days and display upcoming weather
      for(let i = 6; i < 40; i+=7) {
         var day = data.list[i]
         var [date] = day.dt_txt.split(" ")
         var icon = day.weather[0].icon

         forecast.push({
           date: date,
           hum: Math.trunc(day.main.humidity),
           minK: day.main.temp_min,
           maxK: day.main.temp_max,
         })

         $("#img" + (forecast.length - 1)).attr(
          "src",
          "https://openweathermap.org/img/wn/" + icon + "@2x.png"
         );
      }

      lastWeather = { currentTempK: currentTempK, currentHum: currentHum, forecast: forecast }
      renderWeather()

      addPastSearch({ id: Date.now(), city: city })
    })
  })
  .catch((error) => {
    console.error(error)
    setWeatherStatus("Couldn't load weather: " + error.message)
  })
  .finally(() => {
    setSearchInFlight(false)
  })
 }

 //sets the state to pull the average gas prices
function setState(){
state = $('#stateSelect').val()

if (!state) {
  setFormError("Please select a state.")
  return
}

setGasStatus("Loading gas prices...")

//pulls the gas price average
var xhr = new XMLHttpRequest();
xhr.withCredentials = false;

xhr.addEventListener('readystatechange', function () {
  if (this.readyState === this.DONE) {
    if (this.status < 200 || this.status >= 300) {
      console.error("Gas price request failed with status " + this.status)
      setGasStatus("Couldn't load gas prices (" + this.status + ")")
      return
    }

    try {
      var responseText = JSON.parse(this.responseText);

      //runs through the api to pull the prices for fuel types
      //result.state is a one-element array, not a plain object
      var stateData = responseText['result']['state'][0]
      var gasPrice = stateData['gasoline']
      var midGrade = stateData['midGrade']
      var premium = stateData['premium']
      var diesel = stateData['diesel']

      gasPrice = gasPrice.slice(0, gasPrice.length - 1);
      midGrade = midGrade.slice(0, midGrade.length - 1);
      premium = premium.slice(0, premium.length - 1);
      diesel = diesel.slice(0, diesel.length - 1);

      //adds the prices to the pre set places on HTML
      $('#gasPrice').text('Average Gas: $' + (gasPrice));
      $('#midGrade').text('Average Mid: $' + (midGrade));
      $('#premiumPrice').text('Average Premium: $' + (premium));
      $('#dieselPrice').text('Average Diesel: $' + (diesel));

      addPastSearch({ id: Date.now() + 1, city: city, state: state, gasPrice: gasPrice })
    } catch (error) {
      console.error(error)
      setGasStatus("Couldn't load gas prices: bad response")
      return
    }
  }
});
xhr.addEventListener('error', function () {
  console.error("Gas price network request failed")
  setGasStatus("Couldn't load gas prices: network error")
});
//API request
xhr.open("GET", `https://api.collectapi.com/gasPrice/stateUsaPrice?state=${state}`);
xhr.setRequestHeader("content-type", "application/json");
xhr.setRequestHeader("authorization", "apikey " + COLLECTAPI_KEY);

xhr.send();

}

function clearHistory(event){
  pastSearches = [];
  lastWeather = null;
  localStorage.removeItem("pastSearches");
  localStorage.removeItem("pastCity");
  localStorage.removeItem("state");
  localStorage.removeItem("pastGas");
  document.location.reload();
}

function toggleUnit(){
  tempUnit = tempUnit === "F" ? "C" : "F";
  localStorage.setItem("tempUnit", tempUnit)
  $('#unitToggle').text(tempUnit === "F" ? "Switch to °C" : "Switch to °F")
  renderWeather()
}


$("#clearSearch").on("click",clearHistory);
$("#unitToggle").on("click",toggleUnit);
$("#searchBtn").on("click",saveCity)
$("#searchBtn").on("click",setState)
$(function () {
  $('#unitToggle').text(tempUnit === "F" ? "Switch to °C" : "Switch to °F")
  renderPastSearches()
})
