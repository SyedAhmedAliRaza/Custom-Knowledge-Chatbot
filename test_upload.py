import requests
url = "http://127.0.0.1:8000/upload"
files = {'files': open('requirements.txt', 'rb')}
r = requests.post(url, files=files)
print(r.status_code, r.text)
