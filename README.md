# OneStop
<br>
<p>The end all be all Dashboard for anyone traveling across the country, enter a city and state and see the current weather and the next four days forecast. See the average gas price for the city to plan where you go for the most bang for your buck. Find a hotel or local restraunt if you plan to stay a while and enjoy the city. If you enjoy the vanlife or just want to plan a weekend trip we got you covered.</p>

## About the code
<br>
<p>The user enters a city and picks a state, then clicks Search. That click runs two independent lookups: <code>saveCity()</code> calls the OpenWeatherMap API for current conditions and a 4-day forecast, and <code>setState()</code> calls the CollectAPI gas price API for that state's average gas, mid-grade, premium, and diesel prices. Both results are rendered into the page and appended to a "Previous Searches" list backed by <code>localStorage</code>, so history survives a page refresh. Failed lookups (bad city name, network error, API error) are caught and shown inline instead of failing silently. Soon coming feature is to also see local hotels and restaurants.</p>
<p>API keys live in <code>assets/config.js</code>, which is gitignored — copy <code>assets/config.example.js</code> to <code>assets/config.js</code> and fill in your own keys to run this locally.</p>

## Webpage

![OneStop home page](./Images/updatedPage1.png)
![Second page](./Images/updated_page2.png)

# iPad and tablet 
![iPad version](./Images/onestopIpad2update.png)

# Cellphone

![iPhone version](./Images/updatesOnestopSS.png)


## URL for website

[Link to active page!](https://tierney03.github.io/OneStop/)

## Resources
[w3schools](https://www.w3schools.com/)<br>
[Mdn](https://developer.mozilla.org/en-US/)<br>
[Stackoverflow](https://stackoverflow.com/)<br>
[jquery](https://jquery.com/)<br>
[openweather](https://openweathermap.org/)<br>
[gasprice](https://collectapi.com/api/gasPrice/gas-prices-api)

