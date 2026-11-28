import { Global, Module } from '@nestjs/common';
import { AppLoggerService } from './logger/app-logger.service';
import { AuthGuard } from './auth/auth.guard';

@Global()
@Module({
  providers: [AppLoggerService, AuthGuard],
  exports: [AppLoggerService, AuthGuard],
})
export class SharedModule {}
