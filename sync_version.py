import datetime

def get_json_data():
    with open('BuildVersion.js', 'rt') as f:
        line = f.read()
        print("params", line)
    f.close()

def write_json_data(dict):
    with open('BuildVersion.js', 'w') as r:
          r.write("export class BuildVersion {static id = 'Portal';static version = '" + getTime() + "';}")
    r.close()

def getTime(date=datetime.datetime.now()):
    return str(date)


the_revised_dict = get_json_data()
write_json_data(the_revised_dict)