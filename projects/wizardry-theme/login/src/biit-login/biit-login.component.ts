import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {Type} from '@biit-solutions/wizardry-theme/inputs';
import {BiitLogin} from "@biit-solutions/wizardry-theme/models";
import {LoginErrors} from "./models/LoginErrors";
import {TRANSLOCO_SCOPE, TranslocoService} from "@jsverse/transloco";
import {SignUpRequest} from "./models/sign-up-request";
import {HttpErrorResponse} from "@angular/common/http";
import {BiitLoginServiceSupport} from "./models/biit-login-service-support";
import {debounceTime, Subject} from "rxjs";

@Component({
    selector: 'biit-login',
    templateUrl: './biit-login.component.html',
    styleUrls: ['./biit-login.component.scss'],
    providers: [{
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/login', alias: "login" },
            multi: true
        }, {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/login-welcome', alias: "login-welcome" },
            multi: true
        }],
    standalone: false
})
export class BiitLoginComponent implements OnInit {

  @Input() login: BiitLogin;
  @Input() allowSignUp = false;
  @Input() allowResetPassword = true;
  @Input() signUpGeneratedPassword = false;
  @Input() signUpGeneratedUsername = true;
  @Input() teams: { key: any, label: string }[];
  @Input() biitLoginServiceSupport: BiitLoginServiceSupport;
  @Input() notification: boolean = false;
  @Input() displayLogin: boolean = false;
  @Input() signupIfCookies: boolean = true;

  @Output() loginSubmit: EventEmitter<BiitLogin>;
  @Output() notRemember: EventEmitter<void>;
  @Output() resetPassword: EventEmitter<string>;
  @Output() signUpSubmit: EventEmitter<SignUpRequest>;
  /** @deprecated Use loginSubmit. */
  @Output() get onLogin() { return this.loginSubmit; } // NOSONAR: legacy public output
  /** @deprecated Use notRemember. */
  @Output() get onNotRemember() { return this.notRemember; } // NOSONAR: legacy public output
  /** @deprecated Use resetPassword. */
  @Output() get onResetPassword() { return this.resetPassword; } // NOSONAR: legacy public output
  /** @deprecated Use signUpSubmit. */
  @Output() get onSignUp() { return this.signUpSubmit; } // NOSONAR: legacy public output

  protected readonly keyId: string;
  protected readonly Type = Type;
  protected readonly LoginError = LoginErrors;

  protected signUpView = false;
  protected signUpData: SignUpRequest = new SignUpRequest();
  protected resetView = false;
  protected resetEmail = "";
  protected dumbTeam: { key: any, label: string };

  protected loginErrors: Map<LoginErrors, string>;
  protected readonly LoginErrors = LoginErrors;
  protected readonly PWD_MIN_LENGTH = 12
  protected readonly PWD_MAX_LENGTH = 25

  protected usernameSearch: Subject<string> = new Subject();
  protected showNotification: boolean = true;

  constructor(public readonly translocoService: TranslocoService) {
    if (!this.login) {
      this.login = new BiitLogin();
    }
    this.usernameSearch.pipe(debounceTime(1000)).subscribe(() => this.checkUsernameExists());
    this.loginSubmit = new EventEmitter<BiitLogin>();
    this.notRemember = new EventEmitter<void>();
    this.resetPassword = new EventEmitter<string>();
    this.signUpSubmit = new EventEmitter<SignUpRequest>();
    this.loginErrors = new Map<LoginErrors, string>();
    const generatedId: number = this.secureRandomBelow(20) + 1;
    this.keyId = `${generatedId < 10 ? '0' : ''}${generatedId}`
  }

  ngOnInit() {
    if (this.allowSignUp && !this.displayLogin) {
      if (this.signupIfCookies) {
        const cookiesAccepted: string | null = localStorage.getItem("cookies-consent");
        if (!cookiesAccepted) {
          this.signUpView = true;
        }
      } else {
        this.signUpView = true;
      }
    }
    if (this.teams && this.teams.length) {
      this.dumbTeam = this.teams[0];
      this.signUpData.team = this.dumbTeam.key;
    }
  }

  protected performLogin(): void {
    if (this.validateLogin()) {
      //Trim username
      if (this.login && this.login.username) {
        this.login.username = this.login.username.trim();
      }
      this.loginSubmit.emit(this.login)
    }
  }

  private validateLogin(): boolean {
    this.loginErrors.clear();
    if (!this.login.username || !this.login.username.length) {
      this.loginErrors.set(LoginErrors.USERNAME, this.translocoService.translate('login.username-empty'));
    }
    if (!this.login.password || !this.login.password.length) {
      this.loginErrors.set(LoginErrors.PASSWORD, this.translocoService.translate('login.password-empty'));
    }
    return !this.loginErrors.size;
  }

  protected performResetPassword(): void {
    if (this.validateResetPassword()) {
      this.resetPassword.emit(this.resetEmail);
      this.restartView();
    }
  }

  private validateResetPassword(): boolean {
    this.loginErrors.clear();
    if (!this.resetEmail.length) {
      this.loginErrors.set(LoginErrors.EMAIL, this.translocoService.translate('login.email-empty'));
    }
    return !this.loginErrors.get(LoginErrors.EMAIL);
  }

  restartView() {
    this.loginErrors.clear();

    this.resetView = false;
    this.resetEmail = "";

    this.signUpView = false;
    this.signUpData = new SignUpRequest();
  }

  protected performSignUp(): void {
    this.signUpData.team = this.dumbTeam?.key;
    if (this.validateSignUp()) {
      if (this.signUpGeneratedPassword) {
        this.signUpData.password = this.generatePassword();
      }
      if (this.dumbTeam) {
        this.signUpData.team = this.dumbTeam.key;
      }
      this.signUpSubmit.emit(this.signUpData);
    }
  }

  private validateSignUp(): boolean {
    this.loginErrors.clear();
    // if (!this.signUpData.name || !this.signUpData.name.length) {
    //   this.loginErrors.set(LoginErrors.NAME, this.translocoService.translate('login.name-empty'));
    // }
    // if (!this.signUpData.lastname || !this.signUpData.lastname.length) {
    //   this.loginErrors.set(LoginErrors.LASTNAME, this.translocoService.translate('login.lastname-empty'));
    // }
    if (!this.signUpData.email || !this.signUpData.email.length) {
      this.loginErrors.set(LoginErrors.EMAIL, this.translocoService.translate('login.email-empty'));
      console.error("Email is mandatory");
    }
    if (!this.signUpGeneratedPassword && (!this.signUpData.password || !this.signUpData.password.length)) {
      this.loginErrors.set(LoginErrors.PASSWORD, this.translocoService.translate('login.password-empty'));
      console.error("Password is mandatory");
    }
    if (!this.signUpGeneratedUsername && (!this.signUpData.username || !this.signUpData.username.length)) {
      this.loginErrors.set(LoginErrors.USERNAME, this.translocoService.translate('login.username-empty'));
      console.error("Username is mandatory");
    }
    if ((this.teams && this.teams.length) && (!this.signUpData.team || !this.signUpData.team.length)) {
      this.loginErrors.set(LoginErrors.TEAM, this.translocoService.translate('login.team-mandatory'));
      console.error("Team is mandatory");
    }
    return !this.loginErrors.size;
  }

  public generatePassword(): string {
    const pattern: RegExp = /[A-Za-z\d@$!%*?&]/;
    const randomSize: number = this.secureRandomBelow(this.PWD_MAX_LENGTH - this.PWD_MIN_LENGTH + 1)
      + this.PWD_MIN_LENGTH;
    let password: string = '';
    while (password.length < randomSize) {
      const result: string = String.fromCodePoint(this.randomChar());
      if (pattern.test(result)) {
        password += result;
      }
    }
    return password;
  }

  private randomChar(): number {
    if (!globalThis.crypto?.getRandomValues) {
      throw new Error('Secure random number generation is unavailable');
    }
    return globalThis.crypto.getRandomValues(new Uint8Array(1))[0];
  }

  private secureRandomBelow(limit: number): number {
    const cutoff = 256 - (256 % limit);
    let value: number;
    do {
      value = this.randomChar();
    } while (value >= cutoff);
    return value % limit;
  }


  protected checkUsernameExists(): void {
    if (this.signUpData.username && this.signUpData.username.length) {
      this.biitLoginServiceSupport.checkUserName(this.signUpData.username).then((exists: boolean) => {
        if (exists) {
          this.loginErrors.set(this.LoginError.USERNAME, this.translocoService.translate('login.username-exists'));
        } else {
          this.loginErrors.delete(this.LoginError.USERNAME);
        }
      }).catch((error: HttpErrorResponse) => {
        if (error instanceof HttpErrorResponse) {
          switch (error.status) {
            case 409:
            case 400:
              this.loginErrors.set(this.LoginError.USERNAME, this.translocoService.translate('login.username-exists'));
              break;
            default:
              throw error;
          }
        }
      });
    }
  }
}
