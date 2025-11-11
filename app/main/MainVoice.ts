import { BaseVoice } from 'orionos-eve-core';
import { MainViewModel } from './MainViewModel';
import { Log } from './Log';
import { PostMessageResponseData, PostMessageResponseDataType } from './types';

const l = new Log('MainVoice');

/**
 * 语音处理
 */
export class MainVoice extends BaseVoice {
    private viewModel: MainViewModel;

    public constructor(viewModel: MainViewModel) {
        l.log('constructor');
        super('MainVoice');
        this.viewModel = viewModel;
    }

    /**
     * 接收语音指令
     *
     * @param intent 语音指令标识
     * @param result 语音识别的数据
     * @param id
     * @param text 语音识别文本
     *
     * @return {boolean}
     *         true 表示该语音指令已被处理，会拦截掉语音指令
     *         false 语音指令未被处理，交给其它opk处理
     */
    public onListenCallback(intent: string, result: any, id: number, text: string): boolean {
        l.log('onListenCallback', { intent, result, id, text });
        this.pushMessageToWeb({ intent, result, id, text });
        switch (intent) {
            case 'general_command&stop':
                this.viewModel.exit();
                return true;
            default:
                return this.viewModel.getIsActive();
        }
    }

    // 此处用 async 是为了减小阻塞后续代码的可能性
    private async pushMessageToWeb(d: any) {
        const data: PostMessageResponseData = {
            data: d,
            errMsg: '',
            type: PostMessageResponseDataType.opkVoiceOnListen
        };
        this.viewModel.webViewRef.current?.postMessage(JSON.stringify(data));
    }

    public speak(): void {
        l.log('speak');
    }

}
