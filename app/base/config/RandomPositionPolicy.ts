import { PositionPolicy } from './PositionPolicy';

const TAG = "RandomPositionPolicy";
export class RandomPositionPolicy implements PositionPolicy{
    private mPosition: number;
    private mWorkQueue: number[];
    private mMaxPosition: number;

    public constructor() {
        this.mPosition = 0;
        this.mMaxPosition = 0;
        this.mWorkQueue = new Array<number>();
    }

    public getPosition = (): any => {
        if (this.mMaxPosition === 0) {
            return 0;
        }
        let result;
        if (this.mWorkQueue.length === 0) {
            this.setWorkList();
        }
        result = this.mWorkQueue.shift();
        if (this.mPosition === this.mMaxPosition) {
            this.mPosition = 0;
            this.setWorkList();
        }
        return result;
    };

    public setMaxPosition = (position: number): void =>{
        if (position <= 0) {
            return;
        }
        this.mMaxPosition = position;
        this.setWorkList();
    };

    private setWorkList = (): void => {
        let size = this.mMaxPosition + 1;
        this.mWorkQueue = new Array<number>();
        let set = new Set<number>();
        while (true) {
            let randomPosition = Math.floor(Math.random() * size);
            console.log(TAG, 'randomPosition = ' + randomPosition);
            set.add(randomPosition);
            console.log(TAG, 'size = ' + set.size + "," + size);
            if (set.size === size) {
                break;
            }
        }
        for (let position of set) {
            this.mWorkQueue.push(position);
        }
    }

    public getType(): any {
        return 1;
    }


}
