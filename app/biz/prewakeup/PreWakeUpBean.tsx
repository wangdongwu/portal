import { PreWakeUpContent } from './PreWakeUpContent';

export class PreWakeUpBean {

    private readonly _distance: number = 0;
    private readonly _needMove: boolean = false;
    private readonly _preWakeupContent: PreWakeUpContent[];

    public constructor(distance: number, needMove: boolean, preWakeupContent: PreWakeUpContent[]) {
        this._distance = distance;
        this._needMove = needMove;
        this._preWakeupContent = preWakeupContent;
    }

    public get distance(): number {
        return this._distance;
    }

    public get needMove(): boolean {
        return this._needMove;
    }

    public get preWakeupContent(): PreWakeUpContent[] {
        return this._preWakeupContent;
    }
}