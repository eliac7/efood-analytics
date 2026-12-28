


<div id="top"></div>


<!-- PROJECT SHIELDS -->
<!--
*** I'm using markdown "reference style" links for readability.
*** Reference links are enclosed in brackets [ ] instead of parentheses ( ).
*** See the bottom of this document for the declaration of the reference variables
*** for contributors-url, forks-url, etc. This is an optional, concise syntax you may use.
*** https://www.markdownguide.org/basic-syntax/#reference-style-links
-->
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]
[![LinkedIn][linkedin-shield]][linkedin-url]



<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/eliac7/efood-analytics">
    <img src="https://i.imgur.com/tRLPLIb.jpg" alt="Logo" width="400">
  </a>

<h3 align="center">E-food Analytics</h3>

  <p align="center">
    <i>Have you ever wondered how much you have spent on E-food? Well, this project is for you. </i>     
    <br/>
    <br/>
    Built with <b>Node.js</b> and <b>Express.js</b> to serve the data from an endpoint of REST API. For the frontend part, built with <b>React.js</b> , <b>Mantine</b> and <b>Tailwind</b> to build a minimal design by me. Includes dynamic Chart and interactive map filled with the stores you have bought from.
    <br />
    <br />
    <a href="https://bit.ly/efood-analytcis">View Demo</a>
    ·
    <a href="https://github.com/eliac7/efood-analytics/issues">Report Bug</a>
    ·
    <a href="https://github.com/eliac7/efood-analytics/issues">Request Feature</a>
  </p>
</div>







<!-- ABOUT THE PROJECT -->
## About The Project
<p align="center">
  <a href="https://bit.ly/efood-analytcis" target="_blank">
    <img src="https://i.imgur.com/FIQtp9N.png" alt="Efood analytics "/>
  </a>
</p>

### Features
<ul>
   <li>First Order</li>
    <li>Latest Order</li>
    <li>Total Orders</li>
     <li>Total Spendings</li>
     <li>Unique stores</li>
     <li>Number of tips</li>
     <li>Most frequent store</li>
     <li>Most frequent product </li>
     <li> Payement types ( Credit Card, Cash, PayPal, Google Pay, Apple Pay)</li>
     <li>Chart with statistics for orders per year alongside spendings per year </li>
     <li>Map with all the stores you bought from, with number of orders and total spending on each store</li>
   </ul>


<p align="right">(<a href="#top">back to top</a>)</p>



### Built With

* [Node.js](https://nodejs.org/en/)
* [Expressjs](https://expressjs.com/)
* [React.js](https://reactjs.org/)
* [React Query](https://react-query-v3.tanstack.com/)
* [Mantine](https://mantine.dev/)
* [TailwindCSS](https://tailwindcss.com/)
* [ApexCharts](https://apexcharts.com/)
* [React Leaflet](https://react-leaflet.js.org/)
* [React-Icons](https://react-icons.github.io/react-icons/)

<p align="right">(<a href="#top">back to top</a>)</p>



<!-- GETTING STARTED -->
## Getting Started

To get a local copy up and running follow these simple example steps.

### Prerequisites

This is an example of how to list things you need to use the software and how to install them.
* npm
  ```sh
  npm install npm@latest -g
  ```

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/eliac7/efood-analytics.git
   ```
2. Install NPM packages for the outer folder, frontend and backend
   ```sh
   npm install
   ```
3. Open a terminal on the folder and enter:
   ```npm run dev```

### Linting

Run `npm run lint` from the repository root to check both projects. Each project also supports `npm run lint` and `npm run lint:fix` in its own directory.

Install the root dev dependencies before linting the backend. The root provides ESLint and its TypeScript 6 parser dependencies so the backend can keep using TypeScript 7 for builds.

### Download your raw order history

The dashboard endpoint (`GET /api/orders`) returns only calculated statistics. To save the raw e-food orders as JSON locally, first obtain a valid e-food session ID, then run this from the repository root:

```powershell
$env:EFOOD_SESSION_ID = "your-session-id"
npm run download:orders --prefix backend
```

The command writes a timestamped JSON file to `backend/data/`. That directory is ignored by Git, so your order history will not be committed. To choose a filename, use:

```powershell
npm run download:orders --prefix backend -- --out data/my-orders.json
```

Avoid sharing your session ID or the exported JSON, since both may contain personal information.
  

<p align="right">(<a href="#top">back to top</a>)</p>





<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#top">back to top</a>)</p>



<!-- LICENSE -->
## License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<p align="right">(<a href="#top">back to top</a>)</p>



<!-- CONTACT -->
## Contact

Ilias Thalassochoritis - [@ilias_thal](https://twitter.com/ilias_thal) - elias_thal(at)hotmail.com

Project Link: [https://github.com/eliac7/efood-analytics](https://github.com/eliac7/efood-analytics)

<p align="right">(<a href="#top">back to top</a>)</p>



<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[contributors-shield]: https://img.shields.io/github/contributors/eliac7/efood-analytics.svg?style=for-the-badge
[contributors-url]: https://github.com/eliac7/efood-analytics/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/eliac7/efood-analytics.svg?style=for-the-badge
[forks-url]: https://github.com/eliac7/efood-analytics/network/members
[stars-shield]: https://img.shields.io/github/stars/eliac7/efood-analytics.svg?style=for-the-badge
[stars-url]: https://github.com/eliac7/efood-analytics/stargazers
[issues-shield]: https://img.shields.io/github/issues/eliac7/efood-analytics.svg?style=for-the-badge
[issues-url]: https://github.com/eliac7/efood-analytics/issues
[license-shield]: https://img.shields.io/github/license/eliac7/efood-analytics.svg?style=for-the-badge
[license-url]: https://github.com/eliac7/efood-analytics/blob/master/LICENSE
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://www.linkedin.com/in/eliac7/
[product-screenshot]: https://github.com/eliac7/efood-analytics/blob/efood-2022-client/Preview.gif?raw=true
