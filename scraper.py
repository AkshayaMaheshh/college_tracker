from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))

driver.get("https://cutoff.tneaonline.org/")

# 🔥 WAIT HERE FOR YOU TO SOLVE CAPTCHA
input("Solve the verification manually, then press ENTER...")

# Now continue scraping
rows = driver.find_elements("tag name", "tr")

for row in rows:
    print(row.text)

input("Press ENTER to close...")
driver.quit()