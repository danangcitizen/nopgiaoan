import { IsString, Length, Matches } from "class-validator";

export class ChangePinDto {

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, {
    message: "PIN hiện tại phải gồm đúng 6 chữ số",
  })
  currentPin: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, {
    message: "PIN hiện tại phải gồm đúng 6 chữ số",
  })
  confirmPin: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, {
    message: "PIN mới phải gồm đúng 6 chữ số",
  })
  newPin: string;
}