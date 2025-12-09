// 🛰️ Cyberpunk Futuristic Multi-Page Books Scraper
const puppeteer = require("puppeteer");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;
const cliProgress = require("cli-progress");
const chalk = require("chalk");

const csvWriter = createCsvWriter({
    path: "all_books.csv",
    header: [
        { id: "name", title: "Book Name" },
        { id: "price", title: "Price" },
        { id: "rating", title: "Rating" },
    ],
});

// Futuristic loading animation
const loadingFrames = ["⠋","⠙","⠹","⠸","⠼","⠴","⠦","⠧","⠇","⠏"];
function animate(message, duration = 2000) {
    return new Promise(resolve => {
        let i = 0;
        const interval = setInterval(() => {
            process.stdout.write(`\r${chalk.cyan(loadingFrames[i % loadingFrames.length])} ${message}`);
            i++;
        }, 100);
        setTimeout(() => {
            clearInterval(interval);
            process.stdout.write("\r");
            resolve();
        }, duration);
    });
}

(async () => {
    console.log(chalk.greenBright("🚀 Initializing futuristic browser..."));
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();

    let currentPage = 1;
    const baseUrl = "http://books.toscrape.com/catalogue/page-";
    let products = [];

    while (true) {
        const url = `${baseUrl}${currentPage}.html`;
        try {
            await page.goto(url, { waitUntil: "networkidle2" });
        } catch (err) {
            // No more pages
            break;
        }

        console.log(chalk.magenta(`🌌 Scanning page ${currentPage}...`));
        await animate("Syncing with data streams", 1000);

        const pageProducts = await page.evaluate(() => {
            const productList = [];
            document.querySelectorAll(".product_pod").forEach(product => {
                const name = product.querySelector("h3 a")?.getAttribute("title") || "Unknown";
                const price = product.querySelector(".price_color")?.innerText || "0";
                const rating = product.querySelector(".star-rating")?.classList[1] || "None";
                productList.push({ name, price, rating });
            });
            return productList;
        });

        if (pageProducts.length === 0) break; // no more products
        products = products.concat(pageProducts);
        currentPage++;
    }

    console.log(chalk.yellow(`✨ Total products found: ${products.length}`));

    // Progress bar for CSV writing
    const progressBar = new cliProgress.SingleBar({
        format: `${chalk.blue('{bar}')} {percentage}% | {value}/{total} Products`,
        barCompleteChar: '\u2588',
        barIncompleteChar: '\u2591',
        hideCursor: true
    });

    progressBar.start(products.length, 0);

    for (let i = 0; i < products.length; i++) {
        await csvWriter.writeRecords([products[i]]);
        progressBar.update(i + 1);
    }

    progressBar.stop();

    console.log(chalk.greenBright("✅ All books saved to all_books.csv"));
    await browser.close();
    console.log(chalk.cyan("🛸 Browser closed. Mission complete!"));
})();
