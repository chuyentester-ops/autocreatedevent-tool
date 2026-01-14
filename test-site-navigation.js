const puppeteer = require('puppeteer');

// Random data generator
function generateRandomData() {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee'];
  const companies = ['Acme Corp', 'TechVision Inc', 'Global Solutions', 'Innovative Systems', 'Digital Dynamics', 'Enterprise Partners', 'Strategic Ventures', 'NextGen Technologies', 'Summit Group', 'Precision Industries', 'Apex Solutions', 'Vanguard Corp', 'Catalyst Enterprises', 'Horizon Group', 'Momentum Inc'];
  const domains = ['company.com', 'business.com', 'corp.net', 'enterprise.com', 'solutions.com', 'tech.io', 'group.com', 'industries.com', 'global.net', 'systems.com'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Seattle', 'Denver', 'Boston', 'Portland'];
  const streets = ['Main Street', 'Oak Avenue', 'Maple Drive', 'Cedar Lane', 'Park Boulevard', 'Washington Street', 'Lake Road', 'Hill Avenue', 'Forest Drive', 'River Street'];

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const company = companies[Math.floor(Math.random() * companies.length)];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  const city = cities[Math.floor(Math.random() * cities.length)];
  const streetNumber = Math.floor(Math.random() * 9999) + 1;
  const street = streets[Math.floor(Math.random() * streets.length)];

  // Generate business email: firstname.lastname@domain
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;

  return {
    firstName: firstName,
    lastName: lastName,
    email: email,
    phone: `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
    address: `${streetNumber} ${street}`,
    city: city,
    zip: `${Math.floor(Math.random() * 90000) + 10000}`,
    message: 'I am interested in learning more about your products and services. Please contact me at your earliest convenience.',
    company: company,
    name: `${firstName} ${lastName}`,
    subject: 'Product Inquiry'
  };
}

// Function to fill form fields (FAST version using direct value setting)
async function fillForm(page, form) {
  try {
    // Generate fresh random data for each form
    const fakeData = generateRandomData();
    console.log(`  Using: ${fakeData.name} <${fakeData.email}> from ${fakeData.company}`);

    const inputs = await form.$$('input, textarea, select');
    let fieldsFilled = 0;

    for (const input of inputs) {
      try {
        const info = await input.evaluate(el => ({
          type: el.type,
          name: el.name || el.id || '',
          tagName: el.tagName.toLowerCase()
        }));

        // Skip submit buttons and hidden fields
        if (info.type === 'submit' || info.type === 'button' || info.type === 'hidden') {
          continue;
        }

        console.log(`  - Filling: ${info.tagName} type=${info.type} name=${info.name}`);

        // Determine value based on field
        let value = 'Test Data';
        const fieldName = info.name.toLowerCase();

        if (info.type === 'email' || fieldName.includes('email')) {
          value = fakeData.email;
        } else if (info.type === 'tel' || fieldName.includes('phone') || fieldName.includes('tel')) {
          value = fakeData.phone;
        } else if (fieldName.includes('first') || fieldName.includes('fname')) {
          value = fakeData.firstName;
        } else if (fieldName.includes('last') || fieldName.includes('lname')) {
          value = fakeData.lastName;
        } else if (fieldName.includes('address')) {
          value = fakeData.address;
        } else if (fieldName.includes('city')) {
          value = fakeData.city;
        } else if (fieldName.includes('zip') || fieldName.includes('postal')) {
          value = fakeData.zip;
        } else if (fieldName.includes('company')) {
          value = fakeData.company;
        } else if (fieldName.includes('subject')) {
          value = fakeData.subject;
        } else if (fieldName.includes('name')) {
          value = fakeData.name;
        } else if (info.tagName === 'textarea' || fieldName.includes('message') || fieldName.includes('comment')) {
          value = fakeData.message;
        }

        // Fill based on field type
        if (info.type === 'checkbox' || info.type === 'radio') {
          await input.click();
        } else if (info.tagName === 'select') {
          const options = await input.$$('option');
          if (options.length > 1) {
            await input.select(await options[1].evaluate(el => el.value));
          }
        } else {
          // FAST: Set value directly instead of typing
          await input.evaluate((el, val) => {
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }, value);
        }

        fieldsFilled++;
      } catch (err) {
        // Skip problematic fields
        continue;
      }
    }

    console.log(`  Filled ${fieldsFilled} field(s)`);
    return fieldsFilled > 0;
  } catch (error) {
    console.log(`  Error: ${error.message}`);
    return false;
  }
}

// Main function
(async () => {
  // Get command line arguments
  const args = process.argv.slice(2);
  const baseUrl = args[0] || 'https://ctest.hostedstaging3.com/';
  const maxPagesLimit = parseInt(args[1]) || 10;
  const headlessMode = args[2] === 'true';

  console.log('Starting site navigation and form testing...');
  console.log(`URL: ${baseUrl}`);
  console.log(`Max Pages: ${maxPagesLimit}`);
  console.log(`Headless: ${headlessMode}\n`);

  const browser = await puppeteer.launch({
    headless: headlessMode,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const visitedUrls = new Set();
  const urlsToVisit = [baseUrl];
  const maxPages = maxPagesLimit;

  while (urlsToVisit.length > 0 && visitedUrls.size < maxPages) {
    const url = urlsToVisit.shift();

    if (visitedUrls.has(url)) {
      continue;
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log(`Visiting: ${url}`);
    console.log('='.repeat(60));

    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      visitedUrls.add(url);

      // Wait for any dynamic content
      await page.waitForTimeout(500);

      // Look for forms on this page (both in main page and iframes)
      const forms = await page.$$('form');
      let iframeForms = [];

      // Check for forms in iframes (for HubSpot, Marketo, Pardot, etc.)
      try {
        const frames = page.frames();
        for (const frame of frames) {
          if (frame !== page.mainFrame()) {
            const frameForms = await frame.$$('form');
            iframeForms.push(...frameForms.map(f => ({ form: f, frame })));
          }
        }
      } catch (e) {
        // Ignore iframe errors
      }

      console.log(`Found ${forms.length} form(s) on main page, ${iframeForms.length} in iframe(s)`);

      // Process main page forms
      if (forms.length > 0) {
        for (let i = 0; i < forms.length; i++) {
          console.log(`\n[Main] Processing form ${i + 1}/${forms.length}:`);
          const filled = await fillForm(page, forms[i]);

          if (filled) {
            console.log('  Submitting...');
            try {
              const submitButton = await forms[i].$('button[type="submit"], input[type="submit"], button:not([type="button"])');
              if (submitButton) {
                await submitButton.click();
                console.log('  Submitted!');
                await page.waitForTimeout(2000);

                // Check if navigated to different URL
                const currentUrl = page.url();
                if (currentUrl !== url) {
                  const currentDomain = new URL(currentUrl).hostname;
                  const originalDomain = new URL(url).hostname;

                  // If navigated to external site or different page, go back
                  if (currentDomain !== originalDomain) {
                    console.log(`  Redirected to external site: ${currentDomain}`);
                    console.log('  Navigating back to testing site...');
                  } else {
                    console.log(`  Navigated to: ${currentUrl}`);
                  }

                  await page.goBack({ waitUntil: 'networkidle2' }).catch(() => {});
                  await page.waitForTimeout(500);
                  console.log('  Returned to testing site');
                }
              }
            } catch (error) {
              console.log(`  Submit error: ${error.message.substring(0, 50)}`);
            }
          }
        }
      }

      // Process iframe forms
      if (iframeForms.length > 0) {
        for (let i = 0; i < iframeForms.length; i++) {
          console.log(`\n[Iframe] Processing form ${i + 1}/${iframeForms.length}:`);
          try {
            const { form, frame } = iframeForms[i];
            const filled = await fillForm(frame, form);

            if (filled) {
              console.log('  Submitting...');
              try {
                const submitButton = await form.$('button[type="submit"], input[type="submit"], button:not([type="button"])');
                if (submitButton) {
                  await submitButton.click();
                  console.log('  Submitted!');
                  await page.waitForTimeout(2000);

                  // Check if main page navigated to different URL
                  const currentUrl = page.url();
                  if (currentUrl !== url) {
                    const currentDomain = new URL(currentUrl).hostname;
                    const originalDomain = new URL(url).hostname;

                    // If navigated to external site or different page, go back
                    if (currentDomain !== originalDomain) {
                      console.log(`  Redirected to external site: ${currentDomain}`);
                      console.log('  Navigating back to testing site...');
                    } else {
                      console.log(`  Navigated to: ${currentUrl}`);
                    }

                    await page.goBack({ waitUntil: 'networkidle2' }).catch(() => {});
                    await page.waitForTimeout(500);
                    console.log('  Returned to testing site');
                  }
                }
              } catch (error) {
                console.log(`  Submit error: ${error.message.substring(0, 50)}`);
              }
            }
          } catch (error) {
            console.log(`  Error: ${error.message.substring(0, 50)}`);
          }
        }
      }

      // Find internal links
      const links = await page.$$eval('a[href]', (anchors, base) => {
        return anchors
          .map(a => {
            try {
              const href = a.getAttribute('href');
              if (!href) return null;

              // Convert relative URLs to absolute
              const url = new URL(href, base);

              // Only return links from same domain
              if (url.hostname === new URL(base).hostname) {
                return url.href;
              }
            } catch (e) {
              return null;
            }
            return null;
          })
          .filter(url => url !== null);
      }, baseUrl);

      // Add new links to visit queue
      const uniqueLinks = [...new Set(links)];
      console.log(`\nFound ${uniqueLinks.length} internal link(s)`);

      for (const link of uniqueLinks) {
        if (!visitedUrls.has(link) && !urlsToVisit.includes(link)) {
          urlsToVisit.push(link);
          console.log(`  - Queued: ${link}`);
        }
      }

    } catch (error) {
      console.log(`Error visiting ${url}: ${error.message}`);
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('Navigation complete!');
  console.log(`Total pages visited: ${visitedUrls.size}`);
  console.log('='.repeat(60));

  await browser.close();
})();
