import { Trigger, TriggerProtocol } from 'orionos-eve-core';
import { Log } from './Log';

const l = new Log('MainTrigger');

// 跳转任意opk
export const T_GO_ANY_OPK = 10000;

/**
 * 页面路由跳转，可从业务流程切换到主流程
 */
export class MainTrigger extends Trigger {

    public constructor() {
        l.log('constructor');
        //super参数为Trigger与ViewModel相互通信的标识，必须保证与ViewModel的一致
        super('Main');
    }

    public navSwitch(from: string, to: string): void {
        l.log('navSwitch', { from, to });
    }

    /**
     * 接收处理ViewModel发送过来的消息
     * @param protocol
     */
    public trigger(protocol: TriggerProtocol): void | boolean {
        l.log('trigger:protocol:', protocol);
        // protocol: {"channel":"Main","eventId":10001,"type":1,"result":""}
        switch (protocol.eventId) {
            case T_GO_ANY_OPK: // protocol.result 就是调用 viewModel._apiTrigger() 时传的第二个参数
                const { appKey, params } = protocol.result;
                protocol.result = params || '';
                this._trigger(appKey, protocol);
                break;
        }
        return undefined;
    }

}
