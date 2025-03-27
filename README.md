## 注意事项
本项目是 豹小秘2 首页 Portal 源码。

根据猎户星空的 《代码授权合作协议》, 严禁将代码和文档分享到网盘、github等公开网站。

需要填写自己的appid，并按照开发网站上说的设置protal opk的方法设置这个opk后，才能正常的运行。

## 依赖软件
1. `nodejs`的版本选择`v12.10.0` , 下载地址: https://registry.npmmirror.com/binary.html?path=node/v12.10.0/
2. `python2` , 下载地址: https://www.python.org/downloads/release/python-2718/
3. `adb platform-tools` , 下载地址: https://developer.android.com/tools/releases/platform-tools?hl=zh-cn

## 环境检查
1. 检查`nodejs`版本为`12.10.0` , 检查命令 `node -v` , 期望输出结果 `12.10.0`
2. 检查`npm`版本是安装`node@12.10.0`时自带的版本, 检查命令 `npm -v` , 期望输出结果 `6.10.3`
3. 检查`python2`已安装, 检查命令 `python2 --version` , 期望输出结果 `Python 2.7.18`
4. 检查`adb`工具已安装, 检查命令 `adb --version` , 用最新的, 未明确要求版本号, 实测 `1.0.41` 可以用.
5. 检查`java`已安装, 检查命令 `java -version` , 未明确要求版本号, 实测 `1.8` 可以用.

## 开发注意
1. `react-native`版本为`0.59.15` , 不能升级 , 开发文档 https://github.com/reactnativecn/react-native-website/blob/production/archived_docs/version-0.59/view.md

### 安装依赖需要登录npm私服
```shell
npm login --registry=https://npm.ainirobot.com/repository/eve-group/
```
账号: `xiaoyun`  
密码: `JNOMB4kkiZDuVuBd`  

## 打包
```shell
npm run pack
```

打包产物是 `dist/*.opk`
