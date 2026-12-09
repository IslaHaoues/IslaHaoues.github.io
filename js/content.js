/* Everything the portfolio says. Each entry is one icon and one window. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const GH = 'https://github.com/IslaHaoues/';
  const img = (f, alt, cap) => `<figure><img src="assets/img/${f}" alt="${alt}" loading="lazy">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const stats = list => `<div class="stats">${list.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;
  const chips = list => `<ul class="chips">${list.map(t => `<li>${t}</li>`).join('')}</ul>`;
  const links = list => `<p class="links">${list.map(([t, h]) => `<a class="btn" href="${h}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>`;
  const series = n => `<p class="series">Experimentation series, part ${n} of 3: ${[
    ['babbel', 'Find the problem'], ['parlivo', 'Test a fix'], ['abtest', 'Read the result']
  ].map(([id, t], i) => i + 1 === n ? `<b>${i + 1}. ${t}</b>` : `<a href="#${id}" data-open="${id}">${i + 1}. ${t}</a>`).join(' → ')}</p>`;

  const ITEMS = {
    /* ---------- About ---------- */
    about: {
      title: 'About me', label: 'About me.txt', icon: 'page+person', w: 640,
      html: `
        <h3>Hi, I'm Isla</h3>
        <p class="lede">I find where people drop out of a funnel, turn what I see into testable hypotheses, and read the results with the right statistics.</p>
        <p>For two and a half years I was one of the marketers at a school that trains and certifies EMTs and paramedics, working remotely. I ran Facebook and Instagram ad campaigns end to end and A/B tested creative to decide where the budget went.</p>
        <p>I pair that with an MSc in Computer Engineering and a bachelor's degree in international business, so I can read a funnel report, size a test properly, and build and ship a test variant with AI tools. I'm now moving into growth and CRO on purpose, starting with the projects on this desktop.</p>
        <h4>How I work</h4>
        <ul>
          <li><b>Start from evidence.</b> Every test idea begins with something observed, not a hunch, and has a success rule set before launch.</li>
          <li><b>Compare against a baseline.</b> A result means little until it beats the simple option: the control page, the popularity list, the classic rule.</li>
          <li><b>Check the data before the result.</b> Mismatched groups, duplicate users and uneven splits come before any p-value.</li>
          <li><b>Say what the numbers can't tell you.</b> Every project lists its limitations, because decisions depend on them.</li>
        </ul>
        <h4>Toolkit</h4>
        <dl class="kit">
          <dt>Experimentation and analytics</dt><dd>GA4, GrowthBook, A/B test design, sample size and power, funnel analysis, ICE prioritization</dd>
          <dt>Paid media</dt><dd>Meta Ads (Facebook and Instagram), Google Ads, Display &amp; Video 360, The Trade Desk</dd>
          <dt>Data</dt><dd>Python, pandas, scikit-learn, Google Colab</dd>
          <dt>Build and ship</dt><dd>HTML and CSS, Claude Code, Git and GitHub, Vercel</dd>
        </dl>
        <p class="links"><a class="btn" href="#projects" data-open="projects">See my projects</a><a class="btn ghost" href="#contact" data-open="contact">Get in touch</a></p>
        <p class="note">This desktop was built with the help of Claude Code, the same AI tool I use to build and ship test variants.</p>`
    },

    /* ---------- Experience ---------- */
    experience: {
      title: 'Work experience', label: 'Work experience', icon: 'folder+case', kind: 'folder', w: 560,
      items: ['paramely', 'homie', 'willwear']
    },
    paramely: {
      title: 'Marketing Specialist · Paramely', label: 'Paramely', logo: 'assets/logos/paramely.jpg', w: 640,
      html: `
        <div class="job"><img src="assets/logos/paramely.jpg" alt="Paramely logo"><div>
          <h3>Marketing Specialist</h3>
          <p class="meta">Paramely · Full-time · Remote · Oct 2023 – Apr 2026</p></div></div>
        <p class="lede">A remote marketer for a school that certifies EMTs and paramedics, responsible for student acquisition through Facebook and Instagram ads.</p>
        <ul>
          <li>Planned, launched and managed Facebook and Instagram ad campaigns end to end: audiences, budgets, creative and copy.</li>
          <li>Ran A/B tests on ad media (images and video) and creative, and moved budget toward the ads that performed better.</li>
          <li>Monitored campaign metrics such as CTR, cost per sign-up and conversions, and optimized targeting, creative and spend based on the results.</li>
          <li>Balanced conversion and awareness goals: drove student sign-ups during enrollment, then switched to awareness campaigns once the student limit was reached, to build demand for the next intake.</li>
        </ul>
        ${chips(['Meta Ads', 'Creative A/B tests', 'Budget allocation', 'CTR and cost per sign-up'])}`
    },
    homie: {
      title: 'Guest Relations Executive · Homie Suites', label: 'Homie Suites', logo: 'assets/logos/homie.jpg', w: 620,
      html: `
        <div class="job"><img src="assets/logos/homie.jpg" alt="Homie Suites logo"><div>
          <h3>Guest Relations Executive</h3>
          <p class="meta">Homie Suites · Seasonal · Hybrid · Jun – Jul 2023</p></div></div>
        <ul>
          <li>Managed Airbnb property listings end to end, keeping property details, pricing and availability accurate and consistent across every listing.</li>
          <li>Monitored pricing, availability, occupancy and guest demand on the platform to track how each listing was performing.</li>
          <li>Ran comparable-listing analysis of nearby Airbnb properties to assess pricing position, market competitiveness and seasonal demand, and to benchmark overall listing performance.</li>
        </ul>
        ${chips(['Airbnb', 'Pricing analysis', 'Competitor benchmarking'])}`
    },
    willwear: {
      title: 'Marketing Intern · Will Wear', label: 'Will Wear', icon: 'page+shirt', w: 600,
      html: `
        <div class="job"><img class="px" src="" data-px="page+shirt" alt=""><div>
          <h3>Marketing Intern</h3>
          <p class="meta">Will Wear · Internship · Remote · Mar – May 2021</p></div></div>
        <ul>
          <li>Tracked and analyzed key marketing KPIs such as engagement and reach across campaigns, to understand how each campaign was performing.</li>
          <li>Monitored audience behavior across campaigns and turned the findings into insights that improved campaign targeting and supported more effective digital marketing decisions.</li>
        </ul>
        ${chips(['Social media KPIs', 'Audience analysis'])}`
    },

    /* ---------- Education ---------- */
    education: {
      title: 'Education', label: 'Education', icon: 'folder+cap', kind: 'folder', w: 560,
      items: ['msc', 'bachelor', 'foundation', 'nevada']
    },
    msc: {
      title: 'MSc Computer Engineering', label: 'MSc Computer Eng.', logo: 'assets/logos/bau.jpg', icon: 'page+cap', w: 580,
      html: `
        <div class="job"><img src="assets/logos/bau.jpg" alt="Bahçeşehir University logo"><div>
          <h3>Master of Science, Computer Engineering</h3>
          <p class="meta">Bahçeşehir University · Graduated February 2026</p></div></div>
        <div class="stats one"><div><b>3.43</b><span>Grade</span></div></div>`
    },
    bachelor: {
      title: "Bachelor's degree", label: "Bachelor's degree", logo: 'assets/logos/bau.jpg', icon: 'page+cap', w: 580,
      html: `
        <div class="job"><img src="assets/logos/bau.jpg" alt="Bahçeşehir University logo"><div>
          <h3>Bachelor's degree, International Business &amp; Trade</h3>
          <p class="meta">Bahçeşehir University · Graduated February 2024</p></div></div>`
    },
    foundation: {
      title: 'Foundation year', label: 'Foundation year', icon: 'page+cap', w: 540,
      html: `
        <h3>Foundation year, International Business</h3>
        <p class="meta">Russian State University of Physical Education, Sport, Youth, and Tourism · 2018</p>`
    },
    nevada: {
      title: 'Algerian Youth Leadership Program', label: 'Youth Leadership Program', logo: 'assets/logos/unr.jpg', icon: 'page+cap', w: 580,
      html: `
        <div class="job"><img src="assets/logos/unr.jpg" alt="University of Nevada, Reno logo"><div>
          <h3>Algerian Youth Leadership Program</h3>
          <p class="meta">University of Nevada, Reno · In-person exchange program · 2015</p></div></div>
        <p>An exchange program I took part in at the University of Nevada, Reno while I was in high school.</p>`
    },

    /* ---------- Projects ---------- */
    projects: {
      title: 'Projects', label: 'Projects', icon: 'folder+star', kind: 'folder', w: 640,
      groups: [
        { title: 'Experimentation series: one experiment from start to finish', items: ['babbel', 'parlivo', 'abtest'] },
        { title: 'Data and machine learning', items: ['campaign', 'movies', 'other'] }
      ]
    },
    babbel: {
      title: 'Funnel teardown · Babbel', label: '1 · Funnel teardown', icon: 'page+glass', w: 820,
      html: `
        ${series(1)}
        <h3>Babbel web funnel teardown</h3>
        <p class="lede">A conversion audit of a subscription app's web funnel, from a paid Meta ad to checkout, ending in a ranked test plan and a full experiment brief.</p>
        ${stats([['12', 'friction points found'], ['5', 'test ideas ranked with ICE'], ['~31,250', 'users per group for the top test']])}
        ${img('babbel-overview.webp', 'Five key screens of the funnel: landing page, quiz, email, paywall and checkout', 'Landing page → quiz → email → paywall → checkout, captured on an iPhone.')}
        <h4>What I did</h4>
        <ul>
          <li>Found a live Babbel ad in the Meta Ad Library (United States) and followed it, so I audited the pages paid traffic actually sees.</li>
          <li>Walked the whole funnel on my phone as a Spanish learner and screenshotted every screen, stopping at checkout without paying.</li>
          <li>Audited each screen through five lenses: clarity, friction, trust, price presentation and mobile.</li>
          <li>Turned the findings into 5 hypotheses, ranked them with ICE and wrote an experiment brief for the top idea, with a sample size.</li>
        </ul>
        <h4>The four biggest problems</h4>
        <ol>
          <li><b>The paywall ignores the quiz.</b> None of my answers (travel, conversational, 30 minutes a day) show up where I'm asked to pay.</li>
          <li><b>Account creation comes before the price.</b> Name, email and password take three screens.</li>
          <li><b>No Apple Pay or Google Pay</b> at checkout on an iPhone.</li>
          <li><b>The ad's offer disappears.</b> The landing page promised 33% off Lifetime; the paywall doesn't mention it.</li>
        </ol>
        ${img('babbel-offer.webp', 'The landing page promising 33% off Lifetime next to a paywall with no discount shown', 'The offer from the landing page (left) is missing on the paywall (right).')}
        <h4>Top test idea</h4>
        <p>Add a short "Your Spanish plan" summary above the plans that reflects the learner's quiz answers.</p>
        <dl class="kit">
          <dt>Primary metric</dt><dd>Purchase rate per paywall viewer</dd>
          <dt>Guardrails</dt><dd>Refund requests, checkout errors, page load time</dd>
          <dt>Sample size</dt><dd>About 31,250 users per group to detect a 10% relative lift (5% significance, 80% power): about 3 full weeks at an assumed 25,000 paywall viewers a week</dd>
        </dl>
        <p class="note">I have no access to Babbel's data: the 5% baseline and the traffic are labeled assumptions. Independent project, not affiliated with Babbel.</p>
        ${links([['Read the full report (PDF)', GH + 'babbel-funnel-teardown/blob/main/Babbel-Funnel-Teardown.pdf'], ['View on GitHub', GH + 'babbel-funnel-teardown']])}`
    },
    parlivo: {
      title: 'Live A/B test · Parlivo', label: '2 · Live A/B test', icon: 'page+split', w: 820,
      html: `
        ${series(2)}
        <h3>Parlivo: a live A/B test of a landing page</h3>
        <p class="lede">I built a version of the top idea from my teardown as a working test: two variants on one live page, a 50/50 split, tracking per variant and automatic deployment. Parlivo is a fictional language-learning brand.</p>
        ${stats([['50 / 50', 'split by GrowthBook'], ['2', 'events tagged by variant'], ['7,200', 'visitors needed for a real result']])}
        <p><b>Hypothesis:</b> because people often decide without seeing what they'll actually get, showing a short "Your first week" plan preview above the button will raise the click rate, because the value becomes specific. We'll know when the click rate per visitor rises without the page loading more slowly.</p>
        <div class="pair">
          ${img('parlivo-control.webp', 'Control: headline, subheadline and the Get my plan button', 'Control (A)')}
          ${img('parlivo-variant.webp', 'Variant: the same page with a Your first week plan preview above the button', 'Variant (B)')}
        </div>
        <h4>How it works</h4>
        <dl class="kit">
          <dt>Build</dt><dd>VS Code and Claude Code: plain HTML and CSS, plus about 20 lines of JavaScript</dd>
          <dt>Assignment</dt><dd>GrowthBook feature flag with an experiment rule, 50% of visitors, sticky per visitor</dd>
          <dt>Measurement</dt><dd>GA4 events <code>experiment_viewed</code> and <code>cta_clicked</code>, both tagged with the variant</dd>
          <dt>Deployment</dt><dd>Vercel: every push to GitHub updates the live page</dd>
        </dl>
        <p>Both variants live in one page, so there's no redirect and no flicker. If GrowthBook doesn't load, visitors safely see the control.</p>
        <p class="note">This page gets a few dozen visitors, far from the 7,200 a real result needs, so it demonstrates a working setup, not a winning variant.</p>
        ${links([['Open the live page', 'https://parlivoabtest.vercel.app'], ['View on GitHub', GH + 'parlivo_ab_test']])}`
    },
    abtest: {
      title: 'A/B test analysis', label: '3 · A/B test analysis', icon: 'page+chart', w: 780,
      html: `
        ${series(3)}
        <h3>Old vs new landing page: ship or not?</h3>
        <p class="lede">I analyzed a real A/B test of 290,584 users in Python and wrote a plain-English decision memo. <b>Decision: don't ship the new page.</b></p>
        ${stats([['12.04%', 'old page converted'], ['11.88%', 'new page converted'], ['p = 0.19', 'not significant']])}
        <div class="ci" aria-label="95% confidence interval for the difference: minus 0.39 to plus 0.08 percentage points">
          <p class="ci-t">95% confidence interval for the difference (new − old)</p>
          <div class="ci-axis"><span class="ci-zero"></span><span class="ci-bar"></span><span class="ci-dot"></span></div>
          <div class="ci-lab"><span>−0.5 pp</span><span>0</span><span>+0.5 pp</span></div>
          <p class="ci-n">−0.39 to +0.08 percentage points. The best case is under 1% relative uplift.</p>
        </div>
        <h4>What I did</h4>
        <ol>
          <li><b>Checked the data first.</b> Removed 3,893 rows where users saw the other group's page, and one duplicate user.</li>
          <li><b>Checked the split</b> for sample ratio mismatch: 50.006% vs 49.994%, chi-square p = 0.95. The randomization worked.</li>
          <li><b>Tested significance</b> with a two-sided two-proportion z-test: z = −1.31, p = 0.19.</li>
          <li><b>Built a 95% confidence interval</b> to see how big the real effect could be.</li>
          <li><b>Checked power:</b> the test could detect a 2.8% relative change, so this is a real "no meaningful difference", not a test that was too small.</li>
        </ol>
        <h4>What I'd do next</h4>
        <ul>
          <li>Keep the old page and spend the next test on a bolder change.</li>
          <li>Find out why 1.3% of users saw the wrong page before running another test.</li>
          <li>Not slice the data afterwards to find a segment where the new page "won".</li>
        </ul>
        ${links([['Read the decision memo (PDF)', GH + 'landing-page-ab-test-analysis/blob/main/AB-Test-Result-Memo.pdf'], ['See the notebook', GH + 'landing-page-ab-test-analysis/blob/main/landing_page_ab_test_analysis.ipynb'], ['View on GitHub', GH + 'landing-page-ab-test-analysis']])}`
    },
    campaign: {
      title: 'Campaign response prediction', label: 'Campaign response', icon: 'page+target', w: 800,
      html: `
        <h3>Which customers are worth contacting?</h3>
        <p class="lede">A logistic regression model trained on 45,211 customers from a bank's phone marketing campaigns, to rank who is most likely to say yes.</p>
        ${stats([['64%', 'of flagged customers said yes'], ['11.7%', 'average response rate'], ['5.5×', 'better than contacting at random']])}
        <h4>What I did</h4>
        <ul>
          <li>Split the data 80/20, keeping the same share of "yes" in both parts.</li>
          <li>Built one scikit-learn pipeline (encoding, scaling, logistic regression) so nothing leaks between training and test data.</li>
          <li>Judged it on precision and recall, not accuracy: predicting "no" for everyone already scores 88.3%.</li>
        </ul>
        <div class="pair">
          ${img('campaign-features.webp', 'Bar chart of the features with the largest coefficients', 'What drives a yes')}
          ${img('campaign-age.webp', 'Response rate by age group, highest for the youngest and oldest customers', 'Response rate by age group')}
        </div>
        <h4>What it means for a marketing team</h4>
        <ul>
          <li><b>Target with a ranked list.</b> The flagged customers convert at 5.5 times the average, but the model finds only 35% of all responders, so the cut-off should depend on the cost of a call.</li>
          <li><b>Past converters are the best audience:</b> 64.7% of them said yes again.</li>
          <li><b>Timing is a lever</b> worth testing: the month of contact moves the odds a lot.</li>
        </ul>
        <p class="note">Limitation: call duration is only known after the call, so it leaks the answer. A real targeting model should be retrained without it and will score lower.</p>
        ${links([['View on GitHub', GH + 'marketing-campaign-response-prediction']])}`
    },
    movies: {
      title: 'Movie recommender', label: 'Movie recommender', icon: 'page+film', w: 820,
      html: `
        <h3>A movie recommender that learns from a few ratings</h3>
        <p class="lede">A web app that recommends movies from a handful of ratings, using collaborative filtering trained on 20 million MovieLens ratings.</p>
        ${stats([['~2×', 'as accurate as recommending the most popular movies'], ['26,744', 'movies in the catalog'], ['Live', 'demo on Vercel']])}
        ${img('movies-home.webp', 'The recommender home page with a carousel of popular movies', 'The live site')}
        <h4>How it works</h4>
        <ul>
          <li>Trained an ALS matrix factorization model (128 factors) offline in Python.</li>
          <li>A new visitor has no trained vector, so the site builds one on the fly from their ratings and scores every movie in milliseconds, with no retraining.</li>
          <li>Tested that shortcut offline on 10,000 users: it scored as well as the fully trained user vectors.</li>
        </ul>
        <h4>Why it's relevant to growth</h4>
        <p>Same habit as an A/B test: a new method only counts if it beats the simple baseline. Here the baseline was "show everyone the most popular movies", and the model beat it about two to one.</p>
        ${links([['Try the live demo', 'https://recsys-movie-recommender.vercel.app'], ['View on GitHub', GH + 'recommender-movie-website']])}`
    },
    other: {
      title: 'Other projects', label: 'Other projects', icon: 'folder+gear', kind: 'folder', w: 520,
      items: ['copygen', 'rl']
    },
    copygen: {
      title: 'Marketing copy generator', label: 'Copy generator', icon: 'page+pen', w: 760,
      html: `
        <h3>Marketing copy generator</h3>
        <p class="lede">A fine-tuned GPT-2 Large model that writes short ad copy from a product name and description, deployed as a web app. The growth use: generating many ad variants to test, instead of writing each one by hand.</p>
        ${stats([['~9,000', 'ads in the training corpus'], ['3.70', 'validation perplexity'], ['0%', 'repeated phrases within an ad']])}
        ${img('copygen-architecture.webp', 'Architecture diagram of the data, training, evaluation and deployment pipeline', 'From corpus to deployed app')}
        <p class="note">Honest limits: outputs share a house style and would need editing, and fluent text doesn't prove it sells. The next step would be an A/B test of generated copy against human copy in a real ad account.</p>
        ${links([['Try it on Hugging Face (wakes up in about a minute)', 'https://huggingface.co/spaces/izla17/gpt2-marketing-copy-nlg'], ['View on GitHub', GH + 'Marketing-copy-NLP-final']])}`
    },
    rl: {
      title: 'RL task scheduler', label: 'RL task scheduler', icon: 'page+gear', w: 760,
      html: `
        <h3>Can reinforcement learning beat classic task schedulers?</h3>
        <p class="lede">We trained a Deep Q-Network scheduler and compared it with four classic rules across four workload types.</p>
        ${stats([['No', 'the learned scheduler didn\'t win'], ['35–59%', 'less waiting with Shortest Job First vs FCFS'], ['4 × 3', 'workloads × random seeds']])}
        ${img('rl-waiting.webp', 'Bar chart of average waiting time by scheduler and workload', 'Average waiting time by scheduler')}
        <p>The DQN ended up behaving almost exactly like first-come-first-served. The lesson carries straight into experimentation: always compare against a strong, simple baseline, and report a negative result honestly.</p>
        ${links([['View on GitHub', GH + 'RL_TASK_SCHEDULER']])}`
    },

    /* ---------- Certificates ---------- */
    certificates: {
      title: 'Certificates', label: 'Certificates', icon: 'folder+medal', kind: 'folder', w: 600,
      items: ['cert-ga', 'cert-display', 'cert-video', 'cert-dv360', 'cert-ttd']
    },

    /* ---------- Contact and CV ---------- */
    contact: {
      title: 'Contact', label: 'Contact', icon: 'mail', w: 520,
      html: `
        <h3>Let's talk</h3>
        <p class="lede">I'm looking for a junior growth, CRO or user acquisition role, and I'm open to remote work.</p>
        <dl class="kit">
          <dt>Email</dt><dd><a href="mailto:isla.haoues@gmail.com">isla.haoues@gmail.com</a> <button class="btn small" type="button" data-copy="isla.haoues@gmail.com">Copy</button></dd>
          <dt>LinkedIn</dt><dd><a href="https://www.linkedin.com/in/isla-haoues/" target="_blank" rel="noopener">linkedin.com/in/isla-haoues</a></dd>
          <dt>GitHub</dt><dd><a href="https://github.com/IslaHaoues" target="_blank" rel="noopener">github.com/IslaHaoues</a></dd>
        </dl>`
    },
    special: {
      title: 'Special commands', label: 'special-commands.txt', icon: 'page+clover', w: 560,
      html: `
        <h3>You found the secret file</h3>
        <p class="lede">A few things on this desktop do more than they let on.</p>
        <dl class="eggs">
          <dt>Meet the other Isla</dt><dd>Her photo in the welcome note has a pixel twin. Hover over it, or tap it on a phone.</dd>
          <dt>Don't tease the cat</dt><dd>Axel lives just past the right edge of the screen, and he can't resist a cursor that zips past his corner. (Best with a mouse.)</dd>
          <dt>Say his name</dt><dd>Type a certain cat's name anywhere on the desktop.</dd>
          <dt>Golden hour</dt><dd>The clock knows what time it is outside Isla's window. Give it a click.</dd>
          <dt>Feeling lucky?</dt><dd>The IslaOS button likes a double-click.</dd>
          <dt>Once more, from the top</dt><dd>Go back into the room and watch the intro again. Your open windows will be right where you left them.
            <p class="links" style="margin-top:10px"><button class="btn" type="button" data-egg="replay">Replay intro</button></p></dd>
        </dl>`
    },
    cv: {
      title: 'CV', label: 'CV.pdf', icon: 'page+lines', w: 780,
      html: `
        <h3>My CV</h3>
        <p class="lede">My projects, experience, education, certifications and skills.</p>
        <figure class="cv-page"><div class="cv-map"><img src="assets/img/cv-page.webp" alt="Isla Haoues CV, one page: summary, skills, projects, experience, education and certifications" width="1323" height="1871"><a class="hot" href="https://www.linkedin.com/in/isla-haoues/" target="_blank" rel="noopener" aria-label="LinkedIn" style="left:6.68%;top:8.75%;width:20.17%;height:1.84%"></a><a class="hot" href="https://github.com/IslaHaoues" target="_blank" rel="noopener" aria-label="GitHub" style="left:28.36%;top:8.75%;width:17.02%;height:1.84%"></a><a class="hot" href="https://islahaoues.github.io/" target="_blank" rel="noopener" aria-label="Portfolio site" style="left:46.89%;top:8.75%;width:14.87%;height:1.84%"></a><a class="hot" href="mailto:isla.haoues@gmail.com" aria-label="Email Isla" style="left:6.68%;top:10.44%;width:17.9%;height:1.84%"></a></div></figure>
        <p class="links"><a class="btn" href="assets/Isla-Haoues-CV.pdf" download="Isla-Haoues-CV.pdf">Download CV (PDF)</a><a class="btn ghost" href="assets/Isla-Haoues-CV.pdf" target="_blank" rel="noopener">Open in a new tab</a></p>`
    }
  };

  // Five certificates. img: file in assets/certs; verify: the issuer's public credential page.
  [
    { id: 'cert-ga', badge: 'google-analytics', name: 'Google Analytics Certification', label: 'Google Analytics', by: 'Google Skillshop',
      date: 'Issued December 2026 · valid until December 2027', verify: 'https://www.credential.net/222f483b-ad79-4017-a9dc-fd93e8a05699', img: 'google-analytics.webp' },
    { id: 'cert-display', badge: 'google-ads-display', name: 'Google Ads Display Certification', label: 'Google Ads Display', by: 'Google Skillshop',
      date: 'Issued November 2026 · valid until November 2027', verify: 'https://www.credential.net/438b69af-3cbb-49b2-9572-aa5fd5d27e01', img: 'google-ads-display.webp' },
    { id: 'cert-video', badge: 'google-ads-video', name: 'Google Ads Video Certification', label: 'Google Ads Video', by: 'Google Skillshop',
      date: 'Issued November 2026 · valid until November 2027', verify: 'https://www.credential.net/ffc0e88c-e82a-449b-82bf-7e723b110058', img: 'google-ads-video.webp' },
    { id: 'cert-dv360', badge: 'dv360', name: 'Display & Video 360 Certification', label: 'Display & Video 360', by: 'Google Skillshop',
      date: 'Issued November 2026 · valid until November 2027', verify: 'https://www.credential.net/a5119ed0-f1e7-4f10-9065-aa58a9f82b9c', img: 'dv360.webp' },
    { id: 'cert-ttd', badge: 'ttd-kokai', name: 'Trading Essentials: Kokai – Zuma Release', label: 'The Trade Desk: Kokai', by: 'The Trade Desk Edge Academy',
      date: 'Issued November 2026', img: 'ttd-kokai.webp',
      verify: 'https://www.credly.com/badges/380d4d7d-cf35-4036-baf3-610bf33d7d7e' }
  ].forEach(c => {
    const name = c.name.replace('&', '&amp;');
    ITEMS[c.id] = {
      title: c.label, label: c.label, icon: 'page+medal', badge: `assets/badges/${c.badge}.png`, w: c.img ? 720 : 520,
      html: `<div class="cert-head"><div><h3>${name}</h3><p class="meta">${c.by}${c.date ? ' · ' + c.date : ''}</p></div>
        ${c.verify ? links([['Verify this credential', c.verify]]) : ''}</div>
        ${c.img ? `<figure><img src="assets/certs/${c.img}" alt="${name} certificate awarded to Isla Haoues"></figure>`
                : '<div class="cert-slot">Certificate image coming soon</div>'}`
    };
  });

  window.ITEMS = ITEMS;
  window.DESK = ['about', 'experience', 'education', 'projects', 'certificates', 'cv', 'contact'];
})();
