import { observable, action } from 'mobx';
import { InterActionMode } from './InterActionMode'; 

const TAG = 'ModeStore';

export class ModeStore {

    @observable public interActMode: InterActionMode = InterActionMode.AskFree; //当前交互模式
    @observable public shutUpTime: number = 120;  // 别说话了倒计时时间
    @observable public inShutUpState: boolean = false;  // 是否在别说话了状态 


    @action
    public setInterActMode(mode: InterActionMode): void {
        this.interActMode = mode;
    }

    @action 
    public setShutUpTime(time: number): void {
        this.shutUpTime = time;
    }

    @action 
    public setInShutUpState(state: boolean): void {
        this.inShutUpState = state;
    }
    
    public isInShutUpState (): boolean {
        console.log(TAG, 'isInShutUpState: ' + this.inShutUpState );
        return this.inShutUpState;
    }

    public isNotInShutUpState (): boolean {
        console.log(TAG, 'isNotInShutUpState: ' + !this.inShutUpState );
        return !this.inShutUpState;
    }

    public getShutUpTIme(): number {
        return this.shutUpTime;
    }

    public isInAskFreeMode(): boolean {
        return this.interActMode === InterActionMode.AskFree;
    }

}

export const modeStore = new ModeStore();