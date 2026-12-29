import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EnvSchema } from './env.schema';

/** Checks the environment once at start, so a missing setting stops the app there. */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: (env) => EnvSchema.parse(env),
    }),
  ],
})
export class AppConfigModule {}
