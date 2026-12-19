"""Local QA only. Use the installed Playwright and a loopback preview of dssl."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8736/simulations/ai-lab/"
SHOTS = Path(__file__).resolve().parent / "shots"
SHOTS.mkdir(exist_ok=True)
KEY = "ibds.ai-lab.v1"
ANSWERS = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0]  # one deliberate error
LABELS = [0,1,2,0,1,2,0,1,2,0,1,2,0,1,2,0,1,2,0,0]


def play(browser, width):
    page = browser.new_page(viewport={"width":width, "height":768},
                            reduced_motion="reduce" if width<=700 else "no-preference")
    page.set_default_timeout(5500)
    errors, external, overflow = [], [], []
    page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: external.append(r.url) if r.url.startswith("http") and not r.url.startswith("http://127.0.0.1:8736/") else None)
    page.goto(URL)
    def act(key):
        return page.locator(f'[data-act="{key}"]').first
    def click(key):
        act(key).click()
    def field(key):
        return page.locator(f'[data-field="{key}"]')
    def shot(title):
        page.evaluate("window.scrollTo(0,0)")
        if page.evaluate("document.documentElement.scrollWidth > innerWidth + 1"):
            overflow.append(title)
        if width==1366 or (width==1024 and title in ["hub","04-robot"]) or (width==700 and title in ["03-groups","06-hiring"]) or (width==390 and title=="hub"):
            suffix = "" if width==1366 else "-"+str(width)
            page.screenshot(path=SHOTS / (title+suffix+".png"),full_page=True,animations="disabled")
    def begin(i):
        click("door:"+str(i))
        click("predict:0")
        click("try")
    def finish(i):
        click("explain")
        click("check")
        for j in range(i*2,i*2+2):
            click(f"answer:{j}:{ANSWERS[j]}")
        if i<4: click("hub")
        else: click("policy")
    try:
        shot("welcome")
        field("before").fill("I think it learns from examples.")
        field("before").press("Tab")
        page.keyboard.press("Enter")
        act("door:0").wait_for()
        shot("hub")
        counts=page.locator("canvas").evaluate("c=>[Number(c.dataset.triangles),Number(c.dataset.calls)]")
        assert 0<counts[0]<40000 and 0<counts[1]<60
        begin(0)
        for n in [0,1,2]: click(f"ask:{n}")
        click("guess:1")
        shot("01-chat")
        click("open")
        for n in [0,2,4]: click(f"rule:{n}")
        click("visitor")
        assert "No matching rule" in page.inner_text("main")
        shot("01-rules")
        finish(0)
        begin(1)
        for j,label in enumerate(LABELS):
            if j==3:
                page.reload()
                assert "Water bottle" in page.inner_text("main")
                shot("02-label")
            click(f"label:{label}")
        click("train")
        assert "56.3%" in page.inner_text("main")
        shot("02-before")
        field("memory").check()
        assert "Training 100%" in page.inner_text("main")
        shot("02-memory")
        field("memory").uncheck()
        click("broaden")
        assert "93.8%" in page.inner_text("main")
        shot("02-after")
        click("relabel")
        field("edit:0").select_option("1")
        field("edit:0").select_option("0")
        click("returnResults")
        finish(1)
        begin(2)
        click("k:4")
        click("group")
        for j,name in enumerate(["High print and digital","Mostly print","Few loans","Mostly digital"]):
            field("name:"+str(j)).fill(name)
        click("meaning:1")
        shot("03-groups")
        finish(2)
        begin(3)
        click("trainRoute")
        page.get_by_text("Episode 500 / 500",exact=True).wait_for()
        assert "3 park tiles" in page.inner_text("main")
        shot("04-shortcut")
        for _ in range(6):field("reward:3").press("ArrowLeft")
        assert "Episode 0 / 500" in page.inner_text("main")
        click("slow")
        click("trainRoute")
        if width>700:
            act("finish").wait_for()
            click("finish")
        assert "0 park tiles" in page.inner_text("main")
        shot("04-robot")
        finish(3)
        begin(4)
        field("weight:0").press("End")
        assert "· Ripe" in page.inner_text("#score")
        field("weight:0").press("Home")
        assert "Not ripe" in page.inner_text("#score")
        shot("05-network")
        finish(4)
        for j in range(3):click(f"policySet:{j}:1")
        assert page.locator("a[data-verify]").count()==2
        shot("06-hiring")
        click("inquire")
        for i,draft in enumerate([
            "The training data includes work samples. Staff label them ready or not. The system predicts who is ready. Bias could come from missing work experience.",
            "Reuters reported that the AI tool marked down some women’s CVs. It is unclear how many hiring decisions changed.",
            "How did the 2018 report about Amazon’s screening tool in the US change the power of women applicants?",
            "It is worth it if staff check rejected files, unless appeals take so long that all the jobs are filled."
        ]):
            if i==1:click("source:0")
            field("draft").fill(draft)
            page.reload()
            assert field("draft").input_value()==draft
            if i==1:shot("07-inquiry")
            click("next")
        field("after").fill("An AI can learn patterns from labels or rewards, and gaps in either can steer it wrong.")
        assert "Form is coming soon" in page.inner_text("main")
        click("copy")
        page.locator("#copied").get_by_text("Copied.",exact=False).or_(page.locator("#copied textarea")).first.wait_for()
        shot("08-copy")
        with page.expect_download() as saved:
            click("download")
        record=saved.value.path().read_text()
        assert record.count("(right)")==9 and record.count("(wrong)")==1
        assert all(t in record for t in ["56.3%","93.8%","k = 4","Each park tile -6","https://www.reuters.com/article/us-amazon","gaps in either","Broaden the sample"])
        page.once("dialog",lambda d:d.dismiss())
        click("restart")
        assert field("after").input_value()
        page.once("dialog",lambda d:d.accept())
        click("restart")
        page.reload()
        assert not field("before").input_value()
        page.evaluate("k=>localStorage.setItem(k,'{damaged')",KEY)
        page.reload()
        assert "unreadable" in page.inner_text("#save")
        print(width,"PASS all five missions, dilemma, inquiry, record, restart, damaged save. Triangles / draws",counts,"overflow",overflow,"errors",errors,"external",external,flush=True)
        assert not errors and not external and not overflow
    except Exception:
        print(width,"STOP",page.inner_text("main")[:380],errors,overflow,flush=True)
        raise
    finally:
        page.close()


with sync_playwright() as p:
    for w in [1366,1024,700,390]:
        browser=p.chromium.launch(args=["--single-process","--disable-gpu","--no-zygote"])
        print("Chromium",browser.version,flush=True)
        try: play(browser,w)
        finally: browser.close()
