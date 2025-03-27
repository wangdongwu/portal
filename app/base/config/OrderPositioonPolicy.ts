import { PositionPolicy } from './PositionPolicy';


export class OrderPositionPolicy implements PositionPolicy{
    public TAG: string = "OrderPositionPolicy";
    private mPosition: any;
    private mMaxPosition: any;

    public constructor(){
        this.mPosition = 0;
        this.mMaxPosition = 0;
    }

    public getPosition = (): any => {
        if (this.mPosition > this.mMaxPosition){
            this.mPosition = 0;
        }
        return this.mPosition ++;
    }

    public setMaxPosition = (position: any): void => {
        this.mMaxPosition = position;
    }

    public getType(): any {
        return 0;
    }
}
