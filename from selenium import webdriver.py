from selenium import webdriver

driver = webdriver.Chrome()
driver.get("https://www.google.com")

input("If Chrome opened, Selenium is working. Press ENTER to close...")
driver.quit()