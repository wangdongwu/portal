// Config
export interface Config {
    // webview容器打开时的首页地址
    MAIN_URL_INDEX: string;
}

export type Env = 'dev' | 'pre' | 'prod';

// 生产环境
const prod: Config = {
    MAIN_URL_INDEX: 'https://saas.smxzhcs.cn/gov-ai-web/?inRobot=true'
};

// 预生产
const pre: Config = {
    MAIN_URL_INDEX: 'https://presaas.smxzhcs.cn/gov-ai-web/?inRobot=true&hasConsole=true'
};

// 调试
const dev: Config = {
    MAIN_URL_INDEX: 'http://192.168.30.29:8080/gov-ai-web/test/index3?inRobot=true&hasConsole=true&debugEnable=true'
    // MAIN_URL_INDEX: 'http://192.168.31.81:8080/gov-ai-web/?inRobot=true&hasConsole=true'
    // MAIN_URL_INDEX: 'http://192.168.31.81:7002/gov-ai-web/?inRobot=true&hasConsole=true'
};

let initEnv: Env | null = null;

// initEnv = null; // 如果想在启动opk时自行选择环境, 则启用本行
// initEnv = 'dev'; // 本机开发时可以启用本行
initEnv = 'pre'; // 为预产环境打包时启用本行
// initEnv = 'prod'; // 为生产环境打包时启用本行

export const getInitEnv = () => initEnv;

export const getConfig = (env: Env): Config => {
    switch (env) {
        case 'dev':
            return dev;
        case 'pre':
            return pre;
        case 'prod':
            return prod;
        default:
            return prod;
    }
};
