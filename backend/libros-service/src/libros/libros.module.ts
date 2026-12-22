import { Module } from '@nestjs/common';
import { LibrosController } from './libros.controller';
import { LibrosService } from './libros.service';
import { supabaseProvider } from '../supabase.provider';

@Module({
  controllers: [LibrosController],
  providers: [LibrosService, supabaseProvider],
})
export class LibrosModule {}
