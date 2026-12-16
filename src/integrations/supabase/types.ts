export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agendamentos: {
        Row: {
          created_at: string
          created_by: string | null
          data_agendamento: string | null
          id: string
          nf_id: string
          observacao: string | null
          ocorrencia: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_agendamento?: string | null
          id?: string
          nf_id: string
          observacao?: string | null
          ocorrencia?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_agendamento?: string | null
          id?: string
          nf_id?: string
          observacao?: string | null
          ocorrencia?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agendamentos_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_gerencial_acessos: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agente_gerencial_acessos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_gerencial_conversas: {
        Row: {
          created_at: string
          execucao_token: string | null
          executando_em: string | null
          id: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          execucao_token?: string | null
          executando_em?: string | null
          id?: string
          titulo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          execucao_token?: string | null
          executando_em?: string | null
          id?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agente_gerencial_conversas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_gerencial_mensagens: {
        Row: {
          conversa_id: string
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversa_id: string
          created_at?: string
          id?: string
          parts: NonNullable<Json>
          role: string
          user_id: string
        }
        Update: {
          conversa_id?: string
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agente_gerencial_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "agente_gerencial_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_gerencial_mensagens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas_monitoramento: {
        Row: {
          created_at: string
          id: string
          latitude: number | null
          lido: boolean
          lido_em: string | null
          lido_por: string | null
          longitude: number | null
          mensagem: string
          metadata: Json | null
          monitoramento_parada_id: string | null
          monitoramento_rota_id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          latitude?: number | null
          lido?: boolean
          lido_em?: string | null
          lido_por?: string | null
          longitude?: number | null
          mensagem: string
          metadata?: Json | null
          monitoramento_parada_id?: string | null
          monitoramento_rota_id: string
          tipo: string
        }
        Update: {
          created_at?: string
          id?: string
          latitude?: number | null
          lido?: boolean
          lido_em?: string | null
          lido_por?: string | null
          longitude?: number | null
          mensagem?: string
          metadata?: Json | null
          monitoramento_parada_id?: string | null
          monitoramento_rota_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_monitoramento_monitoramento_parada_id_fkey"
            columns: ["monitoramento_parada_id"]
            isOneToOne: false
            referencedRelation: "monitoramento_paradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_monitoramento_monitoramento_parada_id_fkey"
            columns: ["monitoramento_parada_id"]
            isOneToOne: false
            referencedRelation: "vw_diagnostico_paradas_v3"
            referencedColumns: ["parada_id"]
          },
          {
            foreignKeyName: "alertas_monitoramento_monitoramento_rota_id_fkey"
            columns: ["monitoramento_rota_id"]
            isOneToOne: false
            referencedRelation: "monitoramento_rotas"
            referencedColumns: ["id"]
          },
        ]
      }
      apk_heartbeats: {
        Row: {
          app_version: string | null
          bateria_pct: number | null
          created_at: string
          id: string
          meta: Json | null
          motorista_user_id: string | null
          otimizacao_bateria: string | null
          permissao_localizacao: string | null
          placa: string
          recebido_em: string
          ultimo_gps_em: string | null
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          bateria_pct?: number | null
          created_at?: string
          id?: string
          meta?: Json | null
          motorista_user_id?: string | null
          otimizacao_bateria?: string | null
          permissao_localizacao?: string | null
          placa: string
          recebido_em?: string
          ultimo_gps_em?: string | null
        }
        Update: {
          app_version?: string | null
          bateria_pct?: number | null
          created_at?: string
          id?: string
          meta?: Json | null
          motorista_user_id?: string | null
          otimizacao_bateria?: string | null
          permissao_localizacao?: string | null
          placa?: string
          recebido_em?: string
          ultimo_gps_em?: string | null
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_04: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_05: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_06: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_07: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_08: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_09: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_10: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_11: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2026_12: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2027_01: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log_2027_02: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      baixas_entrega: {
        Row: {
          canhoto_pendente_em: string | null
          canhoto_pendente_motivo: string | null
          canhoto_pendente_obs: string | null
          canhoto_pendente_por: string | null
          canhoto_recuperado_em: string | null
          canhoto_recuperado_por: string | null
          conferencia_motivo: string | null
          conferencia_status: string | null
          conferido_em: string | null
          conferido_por: string | null
          created_at: string
          foto_path: string | null
          foto_recibo_path: string | null
          id: string
          imagem_ibac_enviada_em: string | null
          imagem_ibac_queue_id: string | null
          imagem_ibac_tentativas: number
          imagem_ibac_ultimo_erro: string | null
          latitude: number | null
          longitude: number | null
          nf_id: string
          observacao: string | null
          ocorrencia: string | null
          okentrega_enviada_em: string | null
          okentrega_queue_id: string | null
          okentrega_tentativas: number
          okentrega_ultimo_erro: string | null
          recebedor_nome: string | null
          registrado_em: string | null
          registrado_por: string | null
          status: string
          updated_at: string
          validacao_em: string | null
          validacao_em_v1: string | null
          validacao_problemas: Json | null
          validacao_problemas_v1: Json | null
          validacao_score: number | null
          validacao_score_v1: number | null
          validacao_status: string | null
          validacao_status_v1: string | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          canhoto_pendente_em?: string | null
          canhoto_pendente_motivo?: string | null
          canhoto_pendente_obs?: string | null
          canhoto_pendente_por?: string | null
          canhoto_recuperado_em?: string | null
          canhoto_recuperado_por?: string | null
          conferencia_motivo?: string | null
          conferencia_status?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          created_at?: string
          foto_path?: string | null
          foto_recibo_path?: string | null
          id?: string
          imagem_ibac_enviada_em?: string | null
          imagem_ibac_queue_id?: string | null
          imagem_ibac_tentativas?: number
          imagem_ibac_ultimo_erro?: string | null
          latitude?: number | null
          longitude?: number | null
          nf_id: string
          observacao?: string | null
          ocorrencia?: string | null
          okentrega_enviada_em?: string | null
          okentrega_queue_id?: string | null
          okentrega_tentativas?: number
          okentrega_ultimo_erro?: string | null
          recebedor_nome?: string | null
          registrado_em?: string | null
          registrado_por?: string | null
          status?: string
          updated_at?: string
          validacao_em?: string | null
          validacao_em_v1?: string | null
          validacao_problemas?: Json | null
          validacao_problemas_v1?: Json | null
          validacao_score?: number | null
          validacao_score_v1?: number | null
          validacao_status?: string | null
          validacao_status_v1?: string | null
          veiculo_id: string
        }
        Update: {
          canhoto_pendente_em?: string | null
          canhoto_pendente_motivo?: string | null
          canhoto_pendente_obs?: string | null
          canhoto_pendente_por?: string | null
          canhoto_recuperado_em?: string | null
          canhoto_recuperado_por?: string | null
          conferencia_motivo?: string | null
          conferencia_status?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          created_at?: string
          foto_path?: string | null
          foto_recibo_path?: string | null
          id?: string
          imagem_ibac_enviada_em?: string | null
          imagem_ibac_queue_id?: string | null
          imagem_ibac_tentativas?: number
          imagem_ibac_ultimo_erro?: string | null
          latitude?: number | null
          longitude?: number | null
          nf_id?: string
          observacao?: string | null
          ocorrencia?: string | null
          okentrega_enviada_em?: string | null
          okentrega_queue_id?: string | null
          okentrega_tentativas?: number
          okentrega_ultimo_erro?: string | null
          recebedor_nome?: string | null
          registrado_em?: string | null
          registrado_por?: string | null
          status?: string
          updated_at?: string
          validacao_em?: string | null
          validacao_em_v1?: string | null
          validacao_problemas?: Json | null
          validacao_problemas_v1?: Json | null
          validacao_score?: number | null
          validacao_score_v1?: number | null
          validacao_status?: string | null
          validacao_status_v1?: string | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "baixas_entrega_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "baixas_entrega_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      carga_operadores: {
        Row: {
          carga_id: string
          created_at: string
          id: string
          operador_id: string
        }
        ComputedFields: never
        Insert: {
          carga_id: string
          created_at?: string
          id?: string
          operador_id: string
        }
        Update: {
          carga_id?: string
          created_at?: string
          id?: string
          operador_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "carga_operadores_carga_id_fkey"
            columns: ["carga_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
        ]
      }
      cargas: {
        Row: {
          created_at: string
          created_by: string | null
          data: string
          id: string
          import_batch_id: string | null
          lacre: string | null
          motorista: string
          numero_carga: string | null
          observacao: string | null
          operador_responsavel: string | null
          placa: string
          status: Database["public"]["Enums"]["load_status"]
          tipo_carga: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          import_batch_id?: string | null
          lacre?: string | null
          motorista: string
          numero_carga?: string | null
          observacao?: string | null
          operador_responsavel?: string | null
          placa: string
          status?: Database["public"]["Enums"]["load_status"]
          tipo_carga?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          import_batch_id?: string | null
          lacre?: string | null
          motorista?: string
          numero_carga?: string | null
          observacao?: string | null
          operador_responsavel?: string | null
          placa?: string
          status?: Database["public"]["Enums"]["load_status"]
          tipo_carga?: string
          updated_at?: string
        }
        Relationships: []
      }
      cnpj_agenda_automatica: {
        Row: {
          cnpj: string
          created_at: string
          embarcador_id: string | null
          emitente: string | null
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          cnpj: string
          created_at?: string
          embarcador_id?: string | null
          emitente?: string | null
          id?: string
          status?: string
        }
        Update: {
          cnpj?: string
          created_at?: string
          embarcador_id?: string | null
          emitente?: string | null
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "cnpj_agenda_automatica_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
      cnpj_envio_canhoto_auto: {
        Row: {
          ativo: boolean
          cnpj: string
          created_at: string
          descricao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj: string
          created_at?: string
          descricao?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          created_at?: string
          descricao?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      componentes_frete_catalogo: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          descricao: string | null
          id: string
          nome: string
          nome_dacte: string | null
          ordem: number
          tipo_calculo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          nome_dacte?: string | null
          ordem?: number
          tipo_calculo: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          nome_dacte?: string | null
          ordem?: number
          tipo_calculo?: string
          updated_at?: string
        }
        Relationships: []
      }
      config_tracking_pandurata: {
        Row: {
          ativo: boolean
          created_at: string
          data_inicial: string
          id: boolean
          limite_por_rodada: number
          max_tentativas: number
          pausado_motivo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          data_inicial?: string
          id?: boolean
          limite_por_rodada?: number
          max_tentativas?: number
          pausado_motivo?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          data_inicial?: string
          id?: boolean
          limite_por_rodada?: number
          max_tentativas?: number
          pausado_motivo?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      configuracao_fiscal_emitente: {
        Row: {
          ambiente: string
          ativo: boolean
          bairro: string | null
          cep: string | null
          cfop_inter: string | null
          cfop_intra: string | null
          ciot_api_key: string | null
          ciot_provedor: string | null
          cnae: string | null
          cnpj: string
          codigo_municipio_ibge: string
          complemento: string | null
          created_at: string
          created_by: string | null
          email: string | null
          emissor_api: string
          id: string
          ie: string
          ie_st: string | null
          logradouro: string | null
          municipio: string
          nome_fantasia: string | null
          numero: string | null
          observacao_padrao: string | null
          provedor_ambiente: string | null
          provedor_api_key_homolog: string | null
          provedor_api_key_prod: string | null
          provedor_nome: string | null
          proximo_numero_cte: number
          proximo_numero_mdfe: number
          razao_social: string
          regime_tributario: string
          rntrc: string | null
          seguradora_api_endpoint: string | null
          seguradora_api_key: string | null
          seguradora_apolice: string | null
          seguradora_averbacao_mae: string | null
          seguradora_cnpj: string | null
          seguradora_razao: string | null
          serie_cte: number
          serie_mdfe: number
          telefone: string | null
          tomador_padrao: string | null
          uf: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambiente?: string
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cfop_inter?: string | null
          cfop_intra?: string | null
          ciot_api_key?: string | null
          ciot_provedor?: string | null
          cnae?: string | null
          cnpj: string
          codigo_municipio_ibge: string
          complemento?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          emissor_api?: string
          id?: string
          ie: string
          ie_st?: string | null
          logradouro?: string | null
          municipio: string
          nome_fantasia?: string | null
          numero?: string | null
          observacao_padrao?: string | null
          provedor_ambiente?: string | null
          provedor_api_key_homolog?: string | null
          provedor_api_key_prod?: string | null
          provedor_nome?: string | null
          proximo_numero_cte?: number
          proximo_numero_mdfe?: number
          razao_social: string
          regime_tributario: string
          rntrc?: string | null
          seguradora_api_endpoint?: string | null
          seguradora_api_key?: string | null
          seguradora_apolice?: string | null
          seguradora_averbacao_mae?: string | null
          seguradora_cnpj?: string | null
          seguradora_razao?: string | null
          serie_cte?: number
          serie_mdfe?: number
          telefone?: string | null
          tomador_padrao?: string | null
          uf: string
          updated_at?: string
        }
        Update: {
          ambiente?: string
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cfop_inter?: string | null
          cfop_intra?: string | null
          ciot_api_key?: string | null
          ciot_provedor?: string | null
          cnae?: string | null
          cnpj?: string
          codigo_municipio_ibge?: string
          complemento?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          emissor_api?: string
          id?: string
          ie?: string
          ie_st?: string | null
          logradouro?: string | null
          municipio?: string
          nome_fantasia?: string | null
          numero?: string | null
          observacao_padrao?: string | null
          provedor_ambiente?: string | null
          provedor_api_key_homolog?: string | null
          provedor_api_key_prod?: string | null
          provedor_nome?: string | null
          proximo_numero_cte?: number
          proximo_numero_mdfe?: number
          razao_social?: string
          regime_tributario?: string
          rntrc?: string | null
          seguradora_api_endpoint?: string | null
          seguradora_api_key?: string | null
          seguradora_apolice?: string | null
          seguradora_averbacao_mae?: string | null
          seguradora_cnpj?: string | null
          seguradora_razao?: string | null
          serie_cte?: number
          serie_mdfe?: number
          telefone?: string | null
          tomador_padrao?: string | null
          uf?: string
          updated_at?: string
        }
        Relationships: []
      }
      convenios_fiscais: {
        Row: {
          aliquota_icms: number | null
          ativo: boolean
          base_legal: string | null
          cfop_forcado: string | null
          cnpj_root_embarcador: string | null
          created_at: string
          cst_icms: string | null
          descricao: string | null
          id: string
          nome: string
          reducao_base: number | null
          texto_infadfisco: string | null
          texto_infcpl: string | null
          uf_destino: string | null
          uf_origem: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aliquota_icms?: number | null
          ativo?: boolean
          base_legal?: string | null
          cfop_forcado?: string | null
          cnpj_root_embarcador?: string | null
          created_at?: string
          cst_icms?: string | null
          descricao?: string | null
          id?: string
          nome: string
          reducao_base?: number | null
          texto_infadfisco?: string | null
          texto_infcpl?: string | null
          uf_destino?: string | null
          uf_origem?: string | null
          updated_at?: string
        }
        Update: {
          aliquota_icms?: number | null
          ativo?: boolean
          base_legal?: string | null
          cfop_forcado?: string | null
          cnpj_root_embarcador?: string | null
          created_at?: string
          cst_icms?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          reducao_base?: number | null
          texto_infadfisco?: string | null
          texto_infcpl?: string | null
          uf_destino?: string | null
          uf_origem?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      convites_operador: {
        Row: {
          criado_em: string
          criado_por: string
          expira_em: string
          id: string
          token_hash: string
          usado_em: string | null
          usado_por: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          criado_por: string
          expira_em?: string
          id?: string
          token_hash: string
          usado_em?: string | null
          usado_por?: string | null
        }
        Update: {
          criado_em?: string
          criado_por?: string
          expira_em?: string
          id?: string
          token_hash?: string
          usado_em?: string | null
          usado_por?: string | null
        }
        Relationships: []
      }
      cte_detalhes: {
        Row: {
          cfop: string | null
          chave_cte: string
          componentes: NonNullable<Json>
          created_at: string
          created_by: string | null
          data_emissao: string | null
          icms: Json | null
          municipio_fim: string | null
          municipio_inicio: string | null
          numero_cte: string | null
          quantidades: NonNullable<Json>
          uf_fim: string | null
          uf_inicio: string | null
          valor_carga: number | null
          valor_receber: number | null
          valor_total_prestacao: number | null
          xml: string | null
        }
        ComputedFields: never
        Insert: {
          cfop?: string | null
          chave_cte: string
          componentes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          data_emissao?: string | null
          icms?: Json | null
          municipio_fim?: string | null
          municipio_inicio?: string | null
          numero_cte?: string | null
          quantidades?: NonNullable<Json>
          uf_fim?: string | null
          uf_inicio?: string | null
          valor_carga?: number | null
          valor_receber?: number | null
          valor_total_prestacao?: number | null
          xml?: string | null
        }
        Update: {
          cfop?: string | null
          chave_cte?: string
          componentes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          data_emissao?: string | null
          icms?: Json | null
          municipio_fim?: string | null
          municipio_inicio?: string | null
          numero_cte?: string | null
          quantidades?: NonNullable<Json>
          uf_fim?: string | null
          uf_inicio?: string | null
          valor_carga?: number | null
          valor_receber?: number | null
          valor_total_prestacao?: number | null
          xml?: string | null
        }
        Relationships: []
      }
      ctes: {
        Row: {
          carga_id: string
          chave_cte: string
          chave_nf_referenciada: string | null
          cnpj_emitente: string | null
          created_at: string
          data_emissao: string | null
          id: string
          identificador_interno: string | null
          nf_id: string | null
          numero_cte: string
          numero_nf_referenciada: string | null
          razao_social_emitente: string | null
          tipo_documento: string
          valor_frete: number | null
        }
        ComputedFields: never
        Insert: {
          carga_id: string
          chave_cte: string
          chave_nf_referenciada?: string | null
          cnpj_emitente?: string | null
          created_at?: string
          data_emissao?: string | null
          id?: string
          identificador_interno?: string | null
          nf_id?: string | null
          numero_cte: string
          numero_nf_referenciada?: string | null
          razao_social_emitente?: string | null
          tipo_documento?: string
          valor_frete?: number | null
        }
        Update: {
          carga_id?: string
          chave_cte?: string
          chave_nf_referenciada?: string | null
          cnpj_emitente?: string | null
          created_at?: string
          data_emissao?: string | null
          id?: string
          identificador_interno?: string | null
          nf_id?: string | null
          numero_cte?: string
          numero_nf_referenciada?: string | null
          razao_social_emitente?: string | null
          tipo_documento?: string
          valor_frete?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ctes_carga_id_fkey"
            columns: ["carga_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ctes_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      destinatario_apelidos_busca: {
        Row: {
          cnpj_raiz: string
          created_at: string
          created_by: string | null
          id: string
          nome_busca: string
          observacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cnpj_raiz: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome_busca: string
          observacao?: string | null
          updated_at?: string
        }
        Update: {
          cnpj_raiz?: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome_busca?: string
          observacao?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      destinatario_enderecos: {
        Row: {
          apelido: string | null
          ativo: boolean
          bairro: string | null
          cep: string | null
          cidade: string | null
          complemento: string | null
          confianca_coordenada: number | null
          coordenada_atualizada_em: string | null
          coordenada_atualizada_por: string | null
          created_at: string
          destinatario_id: string
          id: string
          latitude: number | null
          logradouro: string | null
          longitude: number | null
          numero: string | null
          observacao: string | null
          origem_coordenada:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          principal: boolean
          tipo_endereco: Database["public"]["Enums"]["tipo_endereco"]
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apelido?: string | null
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          complemento?: string | null
          confianca_coordenada?: number | null
          coordenada_atualizada_em?: string | null
          coordenada_atualizada_por?: string | null
          created_at?: string
          destinatario_id: string
          id?: string
          latitude?: number | null
          logradouro?: string | null
          longitude?: number | null
          numero?: string | null
          observacao?: string | null
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          principal?: boolean
          tipo_endereco?: Database["public"]["Enums"]["tipo_endereco"]
          uf?: string | null
          updated_at?: string
        }
        Update: {
          apelido?: string | null
          ativo?: boolean
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          complemento?: string | null
          confianca_coordenada?: number | null
          coordenada_atualizada_em?: string | null
          coordenada_atualizada_por?: string | null
          created_at?: string
          destinatario_id?: string
          id?: string
          latitude?: number | null
          logradouro?: string | null
          longitude?: number | null
          numero?: string | null
          observacao?: string | null
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          principal?: boolean
          tipo_endereco?: Database["public"]["Enums"]["tipo_endereco"]
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "destinatario_enderecos_destinatario_id_fkey"
            columns: ["destinatario_id"]
            isOneToOne: false
            referencedRelation: "destinatarios"
            referencedColumns: ["id"]
          },
        ]
      }
      destinatario_restricoes: {
        Row: {
          agendamento_obrigatorio: boolean
          altura_max_veiculo_m: number | null
          created_at: string
          destinatario_id: string
          dias_semana: number[] | null
          documentos_canhoto: string[] | null
          exige_escolta: boolean
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          observacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendamento_obrigatorio?: boolean
          altura_max_veiculo_m?: number | null
          created_at?: string
          destinatario_id: string
          dias_semana?: number[] | null
          documentos_canhoto?: string[] | null
          exige_escolta?: boolean
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
        }
        Update: {
          agendamento_obrigatorio?: boolean
          altura_max_veiculo_m?: number | null
          created_at?: string
          destinatario_id?: string
          dias_semana?: number[] | null
          documentos_canhoto?: string[] | null
          exige_escolta?: boolean
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "destinatario_restricoes_destinatario_id_fkey"
            columns: ["destinatario_id"]
            isOneToOne: true
            referencedRelation: "destinatarios"
            referencedColumns: ["id"]
          },
        ]
      }
      destinatarios: {
        Row: {
          ativo: boolean
          cnpj_cpf: string
          created_at: string
          created_by: string | null
          id: string
          ie: string | null
          ie_st: string | null
          indicador_ie: number | null
          nome_fantasia: string | null
          observacao: string | null
          orgao_publico: boolean
          raio_geofence_metros: number | null
          rascunho: boolean
          razao_social: string
          regime_tributario: string | null
          suframa: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj_cpf: string
          created_at?: string
          created_by?: string | null
          id?: string
          ie?: string | null
          ie_st?: string | null
          indicador_ie?: number | null
          nome_fantasia?: string | null
          observacao?: string | null
          orgao_publico?: boolean
          raio_geofence_metros?: number | null
          rascunho?: boolean
          razao_social: string
          regime_tributario?: string | null
          suframa?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj_cpf?: string
          created_at?: string
          created_by?: string | null
          id?: string
          ie?: string | null
          ie_st?: string | null
          indicador_ie?: number | null
          nome_fantasia?: string | null
          observacao?: string | null
          orgao_publico?: boolean
          raio_geofence_metros?: number | null
          rascunho?: boolean
          razao_social?: string
          regime_tributario?: string | null
          suframa?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      divergencias_recebimento: {
        Row: {
          alteracao_motivo: string | null
          anterior_id: string | null
          c_prod: string | null
          cancelado_em: string | null
          cancelado_motivo: string | null
          cancelado_por: string | null
          carga_id: string | null
          criado_em: string
          criado_por: string
          criado_por_nome: string | null
          embarcador: string | null
          etiquetas_bloqueadas: string[]
          etiquetas_ja_bipadas: NonNullable<Json>
          fotos: string[]
          id: string
          nf_id: string | null
          numero_nf: string
          observacao: string | null
          qtd_nao_bloqueada: number
          quantidade: number
          status_nf_anterior: string | null
          tipo: string
          x_prod: string | null
        }
        ComputedFields: never
        Insert: {
          alteracao_motivo?: string | null
          anterior_id?: string | null
          c_prod?: string | null
          cancelado_em?: string | null
          cancelado_motivo?: string | null
          cancelado_por?: string | null
          carga_id?: string | null
          criado_em?: string
          criado_por: string
          criado_por_nome?: string | null
          embarcador?: string | null
          etiquetas_bloqueadas?: string[]
          etiquetas_ja_bipadas?: NonNullable<Json>
          fotos?: string[]
          id?: string
          nf_id?: string | null
          numero_nf: string
          observacao?: string | null
          qtd_nao_bloqueada?: number
          quantidade?: number
          status_nf_anterior?: string | null
          tipo: string
          x_prod?: string | null
        }
        Update: {
          alteracao_motivo?: string | null
          anterior_id?: string | null
          c_prod?: string | null
          cancelado_em?: string | null
          cancelado_motivo?: string | null
          cancelado_por?: string | null
          carga_id?: string | null
          criado_em?: string
          criado_por?: string
          criado_por_nome?: string | null
          embarcador?: string | null
          etiquetas_bloqueadas?: string[]
          etiquetas_ja_bipadas?: NonNullable<Json>
          fotos?: string[]
          id?: string
          nf_id?: string | null
          numero_nf?: string
          observacao?: string | null
          qtd_nao_bloqueada?: number
          quantidade?: number
          status_nf_anterior?: string | null
          tipo?: string
          x_prod?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "divergencias_recebimento_anterior_id_fkey"
            columns: ["anterior_id"]
            isOneToOne: false
            referencedRelation: "divergencias_recebimento"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "divergencias_recebimento_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      divergencias_recebimento_clientes: {
        Row: {
          alteracao_motivo: string | null
          anterior_id: string | null
          c_prod: string
          cancelado_em: string | null
          cancelado_motivo: string | null
          cancelado_por: string | null
          carga_id: string
          criado_em: string
          criado_por: string
          criado_por_nome: string | null
          embarcador: string
          fotos: string[]
          id: string
          nf_id: string | null
          numero_nf: string
          observacao: string | null
          qtd_nf: number | null
          qtd_recebida: number | null
          quantidade: number
          retorno_cd: string | null
          status: string
          x_prod: string
        }
        ComputedFields: never
        Insert: {
          alteracao_motivo?: string | null
          anterior_id?: string | null
          c_prod: string
          cancelado_em?: string | null
          cancelado_motivo?: string | null
          cancelado_por?: string | null
          carga_id: string
          criado_em?: string
          criado_por: string
          criado_por_nome?: string | null
          embarcador: string
          fotos?: string[]
          id?: string
          nf_id?: string | null
          numero_nf?: string
          observacao?: string | null
          qtd_nf?: number | null
          qtd_recebida?: number | null
          quantidade: number
          retorno_cd?: string | null
          status: string
          x_prod: string
        }
        Update: {
          alteracao_motivo?: string | null
          anterior_id?: string | null
          c_prod?: string
          cancelado_em?: string | null
          cancelado_motivo?: string | null
          cancelado_por?: string | null
          carga_id?: string
          criado_em?: string
          criado_por?: string
          criado_por_nome?: string | null
          embarcador?: string
          fotos?: string[]
          id?: string
          nf_id?: string | null
          numero_nf?: string
          observacao?: string | null
          qtd_nf?: number | null
          qtd_recebida?: number | null
          quantidade?: number
          retorno_cd?: string | null
          status?: string
          x_prod?: string
        }
        Relationships: [
          {
            foreignKeyName: "divergencias_recebimento_clientes_anterior_id_fkey"
            columns: ["anterior_id"]
            isOneToOne: false
            referencedRelation: "divergencias_recebimento_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "divergencias_recebimento_clientes_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      divergencias_recebimento_envios: {
        Row: {
          carga_id: string
          enviado_em: string
          enviado_por: string | null
          id: string
          ocorrencias: number
        }
        ComputedFields: never
        Insert: {
          carga_id: string
          enviado_em?: string
          enviado_por?: string | null
          id?: string
          ocorrencias: number
        }
        Update: {
          carga_id?: string
          enviado_em?: string
          enviado_por?: string | null
          id?: string
          ocorrencias?: number
        }
        Relationships: []
      }
      docile_api_envios: {
        Row: {
          ambiente: string
          chave_nfe: string
          cnpj_embarcador: string
          created_at: string
          data_evento: string | null
          enviado_em: string | null
          foto_path: string | null
          http_status: number | null
          id: string
          latitude: number | null
          longitude: number | null
          nf_id: string
          numero_nf: string | null
          origem_id: string | null
          recebedor_nome: string | null
          referencia: string
          resposta: string | null
          status: string
          tentativas: number
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambiente?: string
          chave_nfe: string
          cnpj_embarcador: string
          created_at?: string
          data_evento?: string | null
          enviado_em?: string | null
          foto_path?: string | null
          http_status?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nf_id: string
          numero_nf?: string | null
          origem_id?: string | null
          recebedor_nome?: string | null
          referencia: string
          resposta?: string | null
          status?: string
          tentativas?: number
          tipo: string
          updated_at?: string
        }
        Update: {
          ambiente?: string
          chave_nfe?: string
          cnpj_embarcador?: string
          created_at?: string
          data_evento?: string | null
          enviado_em?: string | null
          foto_path?: string | null
          http_status?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nf_id?: string
          numero_nf?: string | null
          origem_id?: string | null
          recebedor_nome?: string | null
          referencia?: string
          resposta?: string | null
          status?: string
          tentativas?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "docile_api_envios_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          recipient_email: string | null
          status: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          recipient_email?: string | null
          status?: string | null
          template_name?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          recipient_email?: string | null
          status?: string | null
          template_name?: string | null
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      embarcador_regiao_cidades: {
        Row: {
          codigo_municipio_ibge: string | null
          created_at: string
          id: string
          municipio: string
          municipio_norm: string | null
          regiao_id: string
          uf: string
        }
        ComputedFields: never
        Insert: {
          codigo_municipio_ibge?: string | null
          created_at?: string
          id?: string
          municipio: string
          municipio_norm?: never
          regiao_id: string
          uf: string
        }
        Update: {
          codigo_municipio_ibge?: string | null
          created_at?: string
          id?: string
          municipio?: string
          municipio_norm?: never
          regiao_id?: string
          uf?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcador_regiao_cidades_regiao_id_fkey"
            columns: ["regiao_id"]
            isOneToOne: false
            referencedRelation: "embarcador_regioes"
            referencedColumns: ["id"]
          },
        ]
      }
      embarcador_regiao_sla: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          id: string
          observacao: string | null
          prazo_dias_uteis: number
          regiao_id: string
          updated_at: string
          vigente_ate: string | null
          vigente_de: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          observacao?: string | null
          prazo_dias_uteis: number
          regiao_id: string
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          observacao?: string | null
          prazo_dias_uteis?: number
          regiao_id?: string
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcador_regiao_sla_regiao_id_fkey"
            columns: ["regiao_id"]
            isOneToOne: false
            referencedRelation: "embarcador_regioes"
            referencedColumns: ["id"]
          },
        ]
      }
      embarcador_regiao_tarifas: {
        Row: {
          adicional_cte: number | null
          advalorem_percentual: number | null
          ativo: boolean
          componentes_extra: NonNullable<Json>
          created_at: string
          created_by: string | null
          frete_minimo: number | null
          gris_percentual: number | null
          id: string
          observacao: string | null
          pedagio_por_100kg: number | null
          regiao_id: string
          tarifa_fixa: number | null
          tarifa_por_ton: number | null
          updated_at: string
          vigente_ate: string | null
          vigente_de: string
        }
        ComputedFields: never
        Insert: {
          adicional_cte?: number | null
          advalorem_percentual?: number | null
          ativo?: boolean
          componentes_extra?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          frete_minimo?: number | null
          gris_percentual?: number | null
          id?: string
          observacao?: string | null
          pedagio_por_100kg?: number | null
          regiao_id: string
          tarifa_fixa?: number | null
          tarifa_por_ton?: number | null
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Update: {
          adicional_cte?: number | null
          advalorem_percentual?: number | null
          ativo?: boolean
          componentes_extra?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          frete_minimo?: number | null
          gris_percentual?: number | null
          id?: string
          observacao?: string | null
          pedagio_por_100kg?: number | null
          regiao_id?: string
          tarifa_fixa?: number | null
          tarifa_por_ton?: number | null
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcador_regiao_tarifas_regiao_id_fkey"
            columns: ["regiao_id"]
            isOneToOne: false
            referencedRelation: "embarcador_regioes"
            referencedColumns: ["id"]
          },
        ]
      }
      embarcador_regioes: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          embarcador_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          embarcador_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          embarcador_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcador_regioes_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
      embarcadores: {
        Row: {
          ativo: boolean
          centro_custo: string | null
          cnae: string | null
          cnpj: string
          codigo_municipio_ibge: string | null
          contato_email: string | null
          contato_nome: string | null
          contato_telefone: string | null
          created_at: string
          created_by: string | null
          id: string
          ie: string | null
          ie_st: string | null
          indicador_ie: number | null
          municipio: string | null
          nome_fantasia: string | null
          observacao_operacional: string | null
          rascunho: boolean
          razao_social: string
          regime_tributario: string | null
          sla_padrao_horas: number | null
          suframa: string | null
          tabela_frete_id: string | null
          tipo_operacao_padrao: string | null
          tomador_servico: number | null
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          centro_custo?: string | null
          cnae?: string | null
          cnpj: string
          codigo_municipio_ibge?: string | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_telefone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          ie?: string | null
          ie_st?: string | null
          indicador_ie?: number | null
          municipio?: string | null
          nome_fantasia?: string | null
          observacao_operacional?: string | null
          rascunho?: boolean
          razao_social: string
          regime_tributario?: string | null
          sla_padrao_horas?: number | null
          suframa?: string | null
          tabela_frete_id?: string | null
          tipo_operacao_padrao?: string | null
          tomador_servico?: number | null
          uf?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          centro_custo?: string | null
          cnae?: string | null
          cnpj?: string
          codigo_municipio_ibge?: string | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_telefone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          ie?: string | null
          ie_st?: string | null
          indicador_ie?: number | null
          municipio?: string | null
          nome_fantasia?: string | null
          observacao_operacional?: string | null
          rascunho?: boolean
          razao_social?: string
          regime_tributario?: string | null
          sla_padrao_horas?: number | null
          suframa?: string | null
          tabela_frete_id?: string | null
          tipo_operacao_padrao?: string | null
          tomador_servico?: number | null
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcadores_tabela_frete_id_fkey"
            columns: ["tabela_frete_id"]
            isOneToOne: false
            referencedRelation: "tabelas_frete"
            referencedColumns: ["id"]
          },
        ]
      }
      envios_canhoto_manuais: {
        Row: {
          created_at: string
          criado_por: string | null
          criado_por_email: string | null
          destinatarios: string[]
          emails_enviados: number
          enviado_em: string | null
          erro: string | null
          filtro: NonNullable<Json>
          id: string
          itens: Json | null
          observacao: string | null
          partes: NonNullable<Json>
          progresso_offset: number
          status: string
          total_com_canhoto: number
          total_notas: number
          total_sem_canhoto: number
          updated_at: string
          xlsx_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          criado_por_email?: string | null
          destinatarios: string[]
          emails_enviados?: number
          enviado_em?: string | null
          erro?: string | null
          filtro?: NonNullable<Json>
          id?: string
          itens?: Json | null
          observacao?: string | null
          partes?: NonNullable<Json>
          progresso_offset?: number
          status?: string
          total_com_canhoto?: number
          total_notas?: number
          total_sem_canhoto?: number
          updated_at?: string
          xlsx_path?: string | null
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          criado_por_email?: string | null
          destinatarios?: string[]
          emails_enviados?: number
          enviado_em?: string | null
          erro?: string | null
          filtro?: NonNullable<Json>
          id?: string
          itens?: Json | null
          observacao?: string | null
          partes?: NonNullable<Json>
          progresso_offset?: number
          status?: string
          total_com_canhoto?: number
          total_notas?: number
          total_sem_canhoto?: number
          updated_at?: string
          xlsx_path?: string | null
        }
        Relationships: []
      }
      etiquetas: {
        Row: {
          c_prod: string
          carga_id: string
          chave_acesso: string
          conferido_em: string | null
          conferido_interno_em: string | null
          conferido_interno_por: string | null
          conferido_por: string | null
          created_at: string
          divergencia_em: string | null
          divergencia_motivo: string | null
          divergencia_por: string | null
          id: string
          nf_id: string
          numero_nf: string
          qr_payload: string
          seq: number
          status: Database["public"]["Enums"]["label_status"]
          total: number
          x_prod: string
        }
        ComputedFields: never
        Insert: {
          c_prod: string
          carga_id: string
          chave_acesso: string
          conferido_em?: string | null
          conferido_interno_em?: string | null
          conferido_interno_por?: string | null
          conferido_por?: string | null
          created_at?: string
          divergencia_em?: string | null
          divergencia_motivo?: string | null
          divergencia_por?: string | null
          id?: string
          nf_id: string
          numero_nf: string
          qr_payload: string
          seq: number
          status?: Database["public"]["Enums"]["label_status"]
          total: number
          x_prod: string
        }
        Update: {
          c_prod?: string
          carga_id?: string
          chave_acesso?: string
          conferido_em?: string | null
          conferido_interno_em?: string | null
          conferido_interno_por?: string | null
          conferido_por?: string | null
          created_at?: string
          divergencia_em?: string | null
          divergencia_motivo?: string | null
          divergencia_por?: string | null
          id?: string
          nf_id?: string
          numero_nf?: string
          qr_payload?: string
          seq?: number
          status?: Database["public"]["Enums"]["label_status"]
          total?: number
          x_prod?: string
        }
        Relationships: [
          {
            foreignKeyName: "etiquetas_carga_id_fkey"
            columns: ["carga_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etiquetas_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      execucoes_tracking_pandurata: {
        Row: {
          concluidas: number
          created_at: string
          detalhe: Json | null
          em_execucao: boolean
          erro: string | null
          finalizado_em: string | null
          id: string
          iniciado_em: string
          lease_expira_em: string
          modo: string
          processadas: number
          recusadas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluidas?: number
          created_at?: string
          detalhe?: Json | null
          em_execucao?: boolean
          erro?: string | null
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string
          lease_expira_em?: string
          modo?: string
          processadas?: number
          recusadas?: number
          updated_at?: string
        }
        Update: {
          concluidas?: number
          created_at?: string
          detalhe?: Json | null
          em_execucao?: boolean
          erro?: string | null
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string
          lease_expira_em?: string
          modo?: string
          processadas?: number
          recusadas?: number
          updated_at?: string
        }
        Relationships: []
      }
      fila_tracking_pandurata: {
        Row: {
          concluido_em: string | null
          created_at: string
          id: string
          invoice_detail_id: number | null
          motivo_conclusao: string | null
          numero_nf: string
          status_enviado: string | null
          status_portal: string | null
          tentativas: number
          trip_id: number | null
          ultima_tentativa_em: string | null
          ultimo_erro: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          id?: string
          invoice_detail_id?: number | null
          motivo_conclusao?: string | null
          numero_nf: string
          status_enviado?: string | null
          status_portal?: string | null
          tentativas?: number
          trip_id?: number | null
          ultima_tentativa_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          id?: string
          invoice_detail_id?: number | null
          motivo_conclusao?: string | null
          numero_nf?: string
          status_enviado?: string | null
          status_portal?: string | null
          tentativas?: number
          trip_id?: number | null
          ultima_tentativa_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      fiscal_monitor_alertas: {
        Row: {
          decidido_em: string | null
          decidido_por: string | null
          detectado_em: string
          fonte_id: string
          id: string
          impacto: string | null
          observacao: string | null
          regras_afetadas: string[]
          relevancia: string
          resumo: string
          status: string
          titulo: string
          trecho: string | null
        }
        ComputedFields: never
        Insert: {
          decidido_em?: string | null
          decidido_por?: string | null
          detectado_em?: string
          fonte_id: string
          id?: string
          impacto?: string | null
          observacao?: string | null
          regras_afetadas?: string[]
          relevancia?: string
          resumo: string
          status?: string
          titulo: string
          trecho?: string | null
        }
        Update: {
          decidido_em?: string | null
          decidido_por?: string | null
          detectado_em?: string
          fonte_id?: string
          id?: string
          impacto?: string | null
          observacao?: string | null
          regras_afetadas?: string[]
          relevancia?: string
          resumo?: string
          status?: string
          titulo?: string
          trecho?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_monitor_alertas_fonte_id_fkey"
            columns: ["fonte_id"]
            isOneToOne: false
            referencedRelation: "fiscal_monitor_fontes"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_monitor_cron_auth: {
        Row: {
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          token?: string
        }
        Update: {
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      fiscal_monitor_fontes: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          tema: string
          ultima_mudanca: string | null
          ultima_verificacao: string | null
          ultimo_erro: string | null
          ultimo_hash: string | null
          ultimo_texto: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          tema: string
          ultima_mudanca?: string | null
          ultima_verificacao?: string | null
          ultimo_erro?: string | null
          ultimo_hash?: string | null
          ultimo_texto?: string | null
          url: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          tema?: string
          ultima_mudanca?: string | null
          ultima_verificacao?: string | null
          ultimo_erro?: string | null
          ultimo_hash?: string | null
          ultimo_texto?: string | null
          url?: string
        }
        Relationships: []
      }
      geocode_cache: {
        Row: {
          address_input: string
          cache_key: string
          created_at: string
          formatted_address: string | null
          hit_count: number
          id: string
          latitude: number
          location_type: string | null
          longitude: number
          place_id: string | null
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_input: string
          cache_key: string
          created_at?: string
          formatted_address?: string | null
          hit_count?: number
          id?: string
          latitude: number
          location_type?: string | null
          longitude: number
          place_id?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          address_input?: string
          cache_key?: string
          created_at?: string
          formatted_address?: string | null
          hit_count?: number
          id?: string
          latitude?: number
          location_type?: string | null
          longitude?: number
          place_id?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      ibac_alertas: {
        Row: {
          created_at: string
          id: string
          lido: boolean
          lido_em: string | null
          lido_por: string | null
          limite: number | null
          mensagem: string
          tipo: string
          valor_atual: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lido?: boolean
          lido_em?: string | null
          lido_por?: string | null
          limite?: number | null
          mensagem: string
          tipo: string
          valor_atual?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          lido?: boolean
          lido_em?: string | null
          lido_por?: string | null
          limite?: number | null
          mensagem?: string
          tipo?: string
          valor_atual?: number | null
        }
        Relationships: []
      }
      ibac_config_alertas: {
        Row: {
          ativo: boolean
          cooldown_minutos: number
          id: boolean
          limite_erros_15min: number
          limite_pendentes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cooldown_minutos?: number
          id?: boolean
          limite_erros_15min?: number
          limite_pendentes?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cooldown_minutos?: number
          id?: boolean
          limite_erros_15min?: number
          limite_pendentes?: number
          updated_at?: string
        }
        Relationships: []
      }
      ibac_config_envio: {
        Row: {
          canhoto_apos_prestacao: boolean
          codigo_evento_entrega: string
          created_at: string
          data_piloto: string | null
          envio_ativo: boolean
          id: boolean
          max_imagem_kb: number
          modo_imagem: string
          placas_piloto: string[]
          updated_at: string
          whitelist_nfs: string[]
        }
        ComputedFields: never
        Insert: {
          canhoto_apos_prestacao?: boolean
          codigo_evento_entrega?: string
          created_at?: string
          data_piloto?: string | null
          envio_ativo?: boolean
          id?: boolean
          max_imagem_kb?: number
          modo_imagem?: string
          placas_piloto?: string[]
          updated_at?: string
          whitelist_nfs?: string[]
        }
        Update: {
          canhoto_apos_prestacao?: boolean
          codigo_evento_entrega?: string
          created_at?: string
          data_piloto?: string | null
          envio_ativo?: boolean
          id?: boolean
          max_imagem_kb?: number
          modo_imagem?: string
          placas_piloto?: string[]
          updated_at?: string
          whitelist_nfs?: string[]
        }
        Relationships: []
      }
      ibac_config_retry: {
        Row: {
          ativo: boolean
          backoff_base_segundos: number
          backoff_max_segundos: number
          id: boolean
          max_tentativas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          backoff_base_segundos?: number
          backoff_max_segundos?: number
          id?: boolean
          max_tentativas?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          backoff_base_segundos?: number
          backoff_max_segundos?: number
          id?: boolean
          max_tentativas?: number
          updated_at?: string
        }
        Relationships: []
      }
      ibac_de_para_eventos: {
        Row: {
          ativo: boolean
          codigo_ibac: string | null
          created_at: string
          descricao_ibac: string | null
          descricao_interna: string
          evento_interno: string
          id: string
          observacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo_ibac?: string | null
          created_at?: string
          descricao_ibac?: string | null
          descricao_interna: string
          evento_interno: string
          id?: string
          observacao?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo_ibac?: string | null
          created_at?: string
          descricao_ibac?: string | null
          descricao_interna?: string
          evento_interno?: string
          id?: string
          observacao?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ibac_eventos_queue: {
        Row: {
          baixa_id: string | null
          carga_id: string | null
          chave_acesso: string | null
          created_at: string
          enviado_em: string | null
          erro_mensagem: string | null
          evento_interno: string
          id: string
          nf_id: string | null
          payload: NonNullable<Json>
          status: string
          tentativas: number
          ultima_tentativa_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          baixa_id?: string | null
          carga_id?: string | null
          chave_acesso?: string | null
          created_at?: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          evento_interno: string
          id?: string
          nf_id?: string | null
          payload?: NonNullable<Json>
          status?: string
          tentativas?: number
          ultima_tentativa_em?: string | null
          updated_at?: string
        }
        Update: {
          baixa_id?: string | null
          carga_id?: string | null
          chave_acesso?: string | null
          created_at?: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          evento_interno?: string
          id?: string
          nf_id?: string | null
          payload?: NonNullable<Json>
          status?: string
          tentativas?: number
          ultima_tentativa_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ibac_foto_substituicoes: {
        Row: {
          backup_path: string | null
          chave: string
          created_at: string
          enviada_em: string | null
          estado: string
          id: string
          imagem_removida_em: string | null
          nova_foto_path: string
          portal_oid: string | null
          resultado: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_path?: string | null
          chave: string
          created_at?: string
          enviada_em?: string | null
          estado?: string
          id?: string
          imagem_removida_em?: string | null
          nova_foto_path: string
          portal_oid?: string | null
          resultado?: string | null
          updated_at?: string
        }
        Update: {
          backup_path?: string | null
          chave?: string
          created_at?: string
          enviada_em?: string | null
          estado?: string
          id?: string
          imagem_removida_em?: string | null
          nova_foto_path?: string
          portal_oid?: string | null
          resultado?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ibac_foto_substituicoes_chave_fkey"
            columns: ["chave"]
            isOneToOne: false
            referencedRelation: "ibac_portal_validacao"
            referencedColumns: ["chave"]
          },
        ]
      }
      ibac_log_envios: {
        Row: {
          created_at: string | null
          duracao_ms: number | null
          endpoint: string | null
          id: string
          queue_id: string | null
          request_body: Json | null
          response_body: Json | null
          response_status: number | null
          sucesso: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duracao_ms?: number | null
          endpoint?: string | null
          id?: string
          queue_id?: string | null
          request_body?: Json | null
          response_body?: Json | null
          response_status?: number | null
          sucesso?: boolean | null
        }
        Update: {
          created_at?: string | null
          duracao_ms?: number | null
          endpoint?: string | null
          id?: string
          queue_id?: string | null
          request_body?: Json | null
          response_body?: Json | null
          response_status?: number | null
          sucesso?: boolean | null
        }
        Relationships: []
      }
      ibac_portal_validacao: {
        Row: {
          chave: string
          consultado_em: string
          correcao_estado: string | null
          correcao_lock: string | null
          correcao_lock_em: string | null
          data_criacao_portal: string | null
          data_entrega: string | null
          justificativa: string | null
          nova_foto_anexada_em: string | null
          nova_foto_enviada_em: string | null
          nova_foto_path: string | null
          nova_foto_queue_id: string | null
          nova_foto_resultado: string | null
          numero_nf: string | null
          possui_imagem: string | null
          recebedor: string | null
          status_portal: string | null
          status_validacao: string | null
        }
        ComputedFields: never
        Insert: {
          chave: string
          consultado_em?: string
          correcao_estado?: string | null
          correcao_lock?: string | null
          correcao_lock_em?: string | null
          data_criacao_portal?: string | null
          data_entrega?: string | null
          justificativa?: string | null
          nova_foto_anexada_em?: string | null
          nova_foto_enviada_em?: string | null
          nova_foto_path?: string | null
          nova_foto_queue_id?: string | null
          nova_foto_resultado?: string | null
          numero_nf?: string | null
          possui_imagem?: string | null
          recebedor?: string | null
          status_portal?: string | null
          status_validacao?: string | null
        }
        Update: {
          chave?: string
          consultado_em?: string
          correcao_estado?: string | null
          correcao_lock?: string | null
          correcao_lock_em?: string | null
          data_criacao_portal?: string | null
          data_entrega?: string | null
          justificativa?: string | null
          nova_foto_anexada_em?: string | null
          nova_foto_enviada_em?: string | null
          nova_foto_path?: string | null
          nova_foto_queue_id?: string | null
          nova_foto_resultado?: string | null
          numero_nf?: string | null
          possui_imagem?: string | null
          recebedor?: string | null
          status_portal?: string | null
          status_validacao?: string | null
        }
        Relationships: []
      }
      integracao_tentativas: {
        Row: {
          created_at: string
          erro: string | null
          http_status: number | null
          id: string
          integracao: string
          sucesso: boolean
          tentativa: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          erro?: string | null
          http_status?: number | null
          id?: string
          integracao: string
          sucesso: boolean
          tentativa: number
        }
        Update: {
          created_at?: string
          erro?: string | null
          http_status?: number | null
          id?: string
          integracao?: string
          sucesso?: boolean
          tentativa?: number
        }
        Relationships: []
      }
      itens_nf: {
        Row: {
          c_prod: string
          created_at: string
          id: string
          nf_id: string
          peso_bruto: number | null
          peso_liquido: number | null
          q_com: number
          u_com: string
          x_prod: string
        }
        ComputedFields: never
        Insert: {
          c_prod: string
          created_at?: string
          id?: string
          nf_id: string
          peso_bruto?: number | null
          peso_liquido?: number | null
          q_com: number
          u_com: string
          x_prod: string
        }
        Update: {
          c_prod?: string
          created_at?: string
          id?: string
          nf_id?: string
          peso_bruto?: number | null
          peso_liquido?: number | null
          q_com?: number
          u_com?: string
          x_prod?: string
        }
        Relationships: [
          {
            foreignKeyName: "itens_nf_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      log_tentativas_tracking_pandurata: {
        Row: {
          criado_em: string
          erro: string | null
          http: number | null
          id: number
          modo: string
          numero_nf: string
          origem: string
          passo: number | null
          situacao: string | null
          status_alvo: string | null
          status_portal: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          erro?: string | null
          http?: number | null
          id?: never
          modo?: string
          numero_nf: string
          origem?: string
          passo?: number | null
          situacao?: string | null
          status_alvo?: string | null
          status_portal?: string | null
        }
        Update: {
          criado_em?: string
          erro?: string | null
          http?: number | null
          id?: never
          modo?: string
          numero_nf?: string
          origem?: string
          passo?: number | null
          situacao?: string | null
          status_alvo?: string | null
          status_portal?: string | null
        }
        Relationships: []
      }
      macro_regiao_termos: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          id: string
          macro_numero: number
          termo: string
          termo_norm: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          id?: string
          macro_numero: number
          termo: string
          termo_norm: string
          tipo: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          id?: string
          macro_numero?: number
          termo?: string
          termo_norm?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "macro_regiao_termos_macro_numero_fkey"
            columns: ["macro_numero"]
            isOneToOne: false
            referencedRelation: "macro_regioes"
            referencedColumns: ["numero"]
          },
        ]
      }
      macro_regioes: {
        Row: {
          ativa: boolean
          atualizado_em: string
          atualizado_por: string | null
          nome: string
          numero: number
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          atualizado_em?: string
          atualizado_por?: string | null
          nome: string
          numero: number
        }
        Update: {
          ativa?: boolean
          atualizado_em?: string
          atualizado_por?: string | null
          nome?: string
          numero?: number
        }
        Relationships: []
      }
      monitor_espaco_tabelas: {
        Row: {
          alerta: boolean
          bytes: number
          id: number
          medido_em: string
          motivo: string | null
          tabela: string
        }
        ComputedFields: never
        Insert: {
          alerta?: boolean
          bytes: number
          id?: number
          medido_em?: string
          motivo?: string | null
          tabela: string
        }
        Update: {
          alerta?: boolean
          bytes?: number
          id?: number
          medido_em?: string
          motivo?: string | null
          tabela?: string
        }
        Relationships: []
      }
      monitoramento_config: {
        Row: {
          batch_max_posicoes: number
          batch_sync_ativo: boolean
          distance_filter_metros: number
          geofence_ativo: boolean
          id: string
          intervalo_critico_segundos: number
          intervalo_padrao_segundos: number
          raio_aproximacao_metros: number
          raio_padrao_metros: number
          tempo_max_sem_atualizacao_min: number
          tempo_maximo_cliente_min: number
          tempo_minimo_atendimento_min: number
          tolerancia_gps_metros: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          batch_max_posicoes?: number
          batch_sync_ativo?: boolean
          distance_filter_metros?: number
          geofence_ativo?: boolean
          id?: string
          intervalo_critico_segundos?: number
          intervalo_padrao_segundos?: number
          raio_aproximacao_metros?: number
          raio_padrao_metros?: number
          tempo_max_sem_atualizacao_min?: number
          tempo_maximo_cliente_min?: number
          tempo_minimo_atendimento_min?: number
          tolerancia_gps_metros?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          batch_max_posicoes?: number
          batch_sync_ativo?: boolean
          distance_filter_metros?: number
          geofence_ativo?: boolean
          id?: string
          intervalo_critico_segundos?: number
          intervalo_padrao_segundos?: number
          raio_aproximacao_metros?: number
          raio_padrao_metros?: number
          tempo_max_sem_atualizacao_min?: number
          tempo_maximo_cliente_min?: number
          tempo_minimo_atendimento_min?: number
          tolerancia_gps_metros?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      monitoramento_paradas: {
        Row: {
          cnpj_destinatario: string | null
          confianca_coordenada: number | null
          created_at: string
          endereco_completo: string | null
          horario_chegada: string | null
          horario_previsto: string | null
          horario_saida: string | null
          id: string
          is_excecao: boolean
          justificativa: string | null
          justificativa_em: string | null
          justificativa_por: string | null
          justificativa_tipo: string | null
          latitude: number | null
          longitude: number | null
          monitoramento_rota_id: string
          ordem: number
          origem_coordenada:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg: number | null
          raio_geofence_metros: number
          razao_social: string | null
          status: string
          tempo_permanencia_min: number | null
          total_caixas: number | null
          total_nfs: number | null
          volume_total_m3: number | null
        }
        ComputedFields: never
        Insert: {
          cnpj_destinatario?: string | null
          confianca_coordenada?: number | null
          created_at?: string
          endereco_completo?: string | null
          horario_chegada?: string | null
          horario_previsto?: string | null
          horario_saida?: string | null
          id?: string
          is_excecao?: boolean
          justificativa?: string | null
          justificativa_em?: string | null
          justificativa_por?: string | null
          justificativa_tipo?: string | null
          latitude?: number | null
          longitude?: number | null
          monitoramento_rota_id: string
          ordem: number
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg?: number | null
          raio_geofence_metros?: number
          razao_social?: string | null
          status?: string
          tempo_permanencia_min?: number | null
          total_caixas?: number | null
          total_nfs?: number | null
          volume_total_m3?: number | null
        }
        Update: {
          cnpj_destinatario?: string | null
          confianca_coordenada?: number | null
          created_at?: string
          endereco_completo?: string | null
          horario_chegada?: string | null
          horario_previsto?: string | null
          horario_saida?: string | null
          id?: string
          is_excecao?: boolean
          justificativa?: string | null
          justificativa_em?: string | null
          justificativa_por?: string | null
          justificativa_tipo?: string | null
          latitude?: number | null
          longitude?: number | null
          monitoramento_rota_id?: string
          ordem?: number
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg?: number | null
          raio_geofence_metros?: number
          razao_social?: string | null
          status?: string
          tempo_permanencia_min?: number | null
          total_caixas?: number | null
          total_nfs?: number | null
          volume_total_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "monitoramento_paradas_monitoramento_rota_id_fkey"
            columns: ["monitoramento_rota_id"]
            isOneToOne: false
            referencedRelation: "monitoramento_rotas"
            referencedColumns: ["id"]
          },
        ]
      }
      monitoramento_rotas: {
        Row: {
          created_at: string
          created_by: string | null
          data: string
          id: string
          motorista: string | null
          paradas_concluidas: number
          placa: string
          status: string
          total_paradas: number
          ultima_atualizacao: string | null
          ultima_lat: number | null
          ultima_lng: number | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          motorista?: string | null
          paradas_concluidas?: number
          placa: string
          status?: string
          total_paradas?: number
          ultima_atualizacao?: string | null
          ultima_lat?: number | null
          ultima_lng?: number | null
          veiculo_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          motorista?: string | null
          paradas_concluidas?: number
          placa?: string
          status?: string
          total_paradas?: number
          ultima_atualizacao?: string | null
          ultima_lat?: number | null
          ultima_lng?: number | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitoramento_rotas_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      motoristas: {
        Row: {
          agencia: string | null
          ativo: boolean
          banco: string | null
          cnh_categoria: string | null
          cnh_numero: string | null
          cnh_validade: string | null
          conta: string | null
          cpf: string
          created_at: string
          created_by: string | null
          eh_tac: boolean
          email: string | null
          id: string
          nome: string
          observacoes: string | null
          pix_chave: string | null
          pix_tipo: string | null
          rntrc: string | null
          telefone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          cnh_categoria?: string | null
          cnh_numero?: string | null
          cnh_validade?: string | null
          conta?: string | null
          cpf: string
          created_at?: string
          created_by?: string | null
          eh_tac?: boolean
          email?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          pix_chave?: string | null
          pix_tipo?: string | null
          rntrc?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          cnh_categoria?: string | null
          cnh_numero?: string | null
          cnh_validade?: string | null
          conta?: string | null
          cpf?: string
          created_at?: string
          created_by?: string | null
          eh_tac?: boolean
          email?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          pix_chave?: string | null
          pix_tipo?: string | null
          rntrc?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      nf_enderecamento: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          nf_id: string
          posicao: string
          principal: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          nf_id: string
          posicao: string
          principal?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          nf_id?: string
          posicao?: string
          principal?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      nf_eventos: {
        Row: {
          ator_id: string | null
          ator_nome: string | null
          created_at: string
          dedupe_key: string | null
          id: string
          nf_id: string
          ocorrido_em: string
          origem: string
          payload: NonNullable<Json>
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ator_id?: string | null
          ator_nome?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          nf_id: string
          ocorrido_em?: string
          origem?: string
          payload?: NonNullable<Json>
          tipo: string
        }
        Update: {
          ator_id?: string | null
          ator_nome?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          nf_id?: string
          ocorrido_em?: string
          origem?: string
          payload?: NonNullable<Json>
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "nf_eventos_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: false
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
        ]
      }
      notas_fiscais: {
        Row: {
          baixa_retroativa_em: string | null
          baixa_retroativa_origem: string | null
          carga_id: string
          chave_acesso: string
          cnpj_destinatario: string | null
          cnpj_emitente: string
          created_at: string
          data_emissao: string | null
          dest_bairro: string | null
          dest_cep: string | null
          dest_cidade: string | null
          dest_logradouro: string | null
          dest_numero: string | null
          dest_razao_social: string | null
          dest_uf: string | null
          id: string
          numero_nf: string
          pernoite: boolean
          pernoite_em: string | null
          peso_bruto: number | null
          peso_liquido: number | null
          qtd_volumes: number | null
          razao_social_emitente: string
          serie: string | null
          status_entrega: string
          termo_sensivel: boolean
          valor_nf: number | null
          volume_m3: number | null
        }
        ComputedFields: never
        Insert: {
          baixa_retroativa_em?: string | null
          baixa_retroativa_origem?: string | null
          carga_id: string
          chave_acesso: string
          cnpj_destinatario?: string | null
          cnpj_emitente: string
          created_at?: string
          data_emissao?: string | null
          dest_bairro?: string | null
          dest_cep?: string | null
          dest_cidade?: string | null
          dest_logradouro?: string | null
          dest_numero?: string | null
          dest_razao_social?: string | null
          dest_uf?: string | null
          id?: string
          numero_nf: string
          pernoite?: boolean
          pernoite_em?: string | null
          peso_bruto?: number | null
          peso_liquido?: number | null
          qtd_volumes?: number | null
          razao_social_emitente: string
          serie?: string | null
          status_entrega?: string
          termo_sensivel?: boolean
          valor_nf?: number | null
          volume_m3?: number | null
        }
        Update: {
          baixa_retroativa_em?: string | null
          baixa_retroativa_origem?: string | null
          carga_id?: string
          chave_acesso?: string
          cnpj_destinatario?: string | null
          cnpj_emitente?: string
          created_at?: string
          data_emissao?: string | null
          dest_bairro?: string | null
          dest_cep?: string | null
          dest_cidade?: string | null
          dest_logradouro?: string | null
          dest_numero?: string | null
          dest_razao_social?: string | null
          dest_uf?: string | null
          id?: string
          numero_nf?: string
          pernoite?: boolean
          pernoite_em?: string | null
          peso_bruto?: number | null
          peso_liquido?: number | null
          qtd_volumes?: number | null
          razao_social_emitente?: string
          serie?: string | null
          status_entrega?: string
          termo_sensivel?: boolean
          valor_nf?: number | null
          volume_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notas_fiscais_carga_id_fkey"
            columns: ["carga_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
        ]
      }
      okentrega_api_retornos: {
        Row: {
          atualizados: number
          consultado_em: string
          erro: string | null
          http_status: number | null
          id: string
          itens: Json | null
          nao_encontrados: number
          total: number
        }
        ComputedFields: never
        Insert: {
          atualizados?: number
          consultado_em?: string
          erro?: string | null
          http_status?: number | null
          id?: string
          itens?: Json | null
          nao_encontrados?: number
          total?: number
        }
        Update: {
          atualizados?: number
          consultado_em?: string
          erro?: string | null
          http_status?: number | null
          id?: string
          itens?: Json | null
          nao_encontrados?: number
          total?: number
        }
        Relationships: []
      }
      okentrega_config: {
        Row: {
          ambiente: string
          blocklist_nfs: string[]
          cnpj_transportadora: string | null
          cnpjs_emitente: string[]
          created_at: string
          entregador_id_homolog: number | null
          entregador_id_producao: number | null
          envio_ativo: boolean
          id: boolean
          max_tentativas: number
          modo_imagem: string
          updated_at: string
          whitelist_nfs: string[]
        }
        ComputedFields: never
        Insert: {
          ambiente?: string
          blocklist_nfs?: string[]
          cnpj_transportadora?: string | null
          cnpjs_emitente?: string[]
          created_at?: string
          entregador_id_homolog?: number | null
          entregador_id_producao?: number | null
          envio_ativo?: boolean
          id?: boolean
          max_tentativas?: number
          modo_imagem?: string
          updated_at?: string
          whitelist_nfs?: string[]
        }
        Update: {
          ambiente?: string
          blocklist_nfs?: string[]
          cnpj_transportadora?: string | null
          cnpjs_emitente?: string[]
          created_at?: string
          entregador_id_homolog?: number | null
          entregador_id_producao?: number | null
          envio_ativo?: boolean
          id?: boolean
          max_tentativas?: number
          modo_imagem?: string
          updated_at?: string
          whitelist_nfs?: string[]
        }
        Relationships: []
      }
      okentrega_cron_auth: {
        Row: {
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          token?: string
        }
        Update: {
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      okentrega_log_envios: {
        Row: {
          created_at: string
          duracao_ms: number | null
          endpoint: string | null
          id: string
          queue_id: string | null
          request_body: Json | null
          response_body: Json | null
          response_status: number | null
          sucesso: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duracao_ms?: number | null
          endpoint?: string | null
          id?: string
          queue_id?: string | null
          request_body?: Json | null
          response_body?: Json | null
          response_status?: number | null
          sucesso?: boolean
        }
        Update: {
          created_at?: string
          duracao_ms?: number | null
          endpoint?: string | null
          id?: string
          queue_id?: string | null
          request_body?: Json | null
          response_body?: Json | null
          response_status?: number | null
          sucesso?: boolean
        }
        Relationships: []
      }
      okentrega_queue: {
        Row: {
          ambiente: string
          baixa_id: string | null
          chave_acesso: string | null
          conciliado_em: string | null
          created_at: string
          enviado_em: string | null
          erro_mensagem: string | null
          id: string
          imagem_enviada_path: string | null
          imagem_origem: string | null
          motivo_recusa: string | null
          nf_id: string | null
          numero_nf: string | null
          ocorrencia_entrega_id: string | null
          payload: NonNullable<Json>
          processamento_iniciado_em: string | null
          status: string
          status_baixa: string | null
          status_comprovante: string | null
          tentativas: number
          tipo_entrega: string
          tipo_ocorrencia_id: number
          ultima_tentativa_em: string | null
          validacao_imagem: Json | null
          validado_em: string | null
          validado_portal_em: string | null
        }
        ComputedFields: never
        Insert: {
          ambiente?: string
          baixa_id?: string | null
          chave_acesso?: string | null
          conciliado_em?: string | null
          created_at?: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          id?: string
          imagem_enviada_path?: string | null
          imagem_origem?: string | null
          motivo_recusa?: string | null
          nf_id?: string | null
          numero_nf?: string | null
          ocorrencia_entrega_id?: string | null
          payload?: NonNullable<Json>
          processamento_iniciado_em?: string | null
          status?: string
          status_baixa?: string | null
          status_comprovante?: string | null
          tentativas?: number
          tipo_entrega?: string
          tipo_ocorrencia_id?: number
          ultima_tentativa_em?: string | null
          validacao_imagem?: Json | null
          validado_em?: string | null
          validado_portal_em?: string | null
        }
        Update: {
          ambiente?: string
          baixa_id?: string | null
          chave_acesso?: string | null
          conciliado_em?: string | null
          created_at?: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          id?: string
          imagem_enviada_path?: string | null
          imagem_origem?: string | null
          motivo_recusa?: string | null
          nf_id?: string | null
          numero_nf?: string | null
          ocorrencia_entrega_id?: string | null
          payload?: NonNullable<Json>
          processamento_iniciado_em?: string | null
          status?: string
          status_baixa?: string | null
          status_comprovante?: string | null
          tentativas?: number
          tipo_entrega?: string
          tipo_ocorrencia_id?: number
          ultima_tentativa_em?: string | null
          validacao_imagem?: Json | null
          validado_em?: string | null
          validado_portal_em?: string | null
        }
        Relationships: []
      }
      okentrega_token: {
        Row: {
          ambiente: string
          created_at: string
          expira_em: string
          token: string
        }
        ComputedFields: never
        Insert: {
          ambiente: string
          created_at?: string
          expira_em: string
          token: string
        }
        Update: {
          ambiente?: string
          created_at?: string
          expira_em?: string
          token?: string
        }
        Relationships: []
      }
      ordens_coleta: {
        Row: {
          cidade: string | null
          codigo_otm: string | null
          contato: string | null
          cpf_motorista: string | null
          created_at: string
          created_by: string | null
          cubagem_m3: number | null
          data_coleta: string
          embarcador_id: string | null
          embarcador_nome: string
          endereco: string
          hora_prevista: string | null
          id: string
          motorista: string | null
          notas_fiscais: string | null
          numero: number
          numero_roteiro: string | null
          observacoes: string | null
          peso_kg: number
          placa: string | null
          placa_carreta: string | null
          placa_carreta_2: string | null
          status: string
          telefone: string | null
          tipo_percurso: string | null
          uf: string | null
          updated_at: string
          volume_liquido_m3: number | null
          volumes: number
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          codigo_otm?: string | null
          contato?: string | null
          cpf_motorista?: string | null
          created_at?: string
          created_by?: string | null
          cubagem_m3?: number | null
          data_coleta?: string
          embarcador_id?: string | null
          embarcador_nome: string
          endereco: string
          hora_prevista?: string | null
          id?: string
          motorista?: string | null
          notas_fiscais?: string | null
          numero?: number
          numero_roteiro?: string | null
          observacoes?: string | null
          peso_kg?: number
          placa?: string | null
          placa_carreta?: string | null
          placa_carreta_2?: string | null
          status?: string
          telefone?: string | null
          tipo_percurso?: string | null
          uf?: string | null
          updated_at?: string
          volume_liquido_m3?: number | null
          volumes?: number
        }
        Update: {
          cidade?: string | null
          codigo_otm?: string | null
          contato?: string | null
          cpf_motorista?: string | null
          created_at?: string
          created_by?: string | null
          cubagem_m3?: number | null
          data_coleta?: string
          embarcador_id?: string | null
          embarcador_nome?: string
          endereco?: string
          hora_prevista?: string | null
          id?: string
          motorista?: string | null
          notas_fiscais?: string | null
          numero?: number
          numero_roteiro?: string | null
          observacoes?: string | null
          peso_kg?: number
          placa?: string | null
          placa_carreta?: string | null
          placa_carreta_2?: string | null
          status?: string
          telefone?: string | null
          tipo_percurso?: string | null
          uf?: string | null
          updated_at?: string
          volume_liquido_m3?: number | null
          volumes?: number
        }
        Relationships: [
          {
            foreignKeyName: "ordens_coleta_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
      overhaul_sm: {
        Row: {
          created_at: string
          criado_por: string | null
          data_rota: string
          detalhes: Json | null
          erro: string | null
          id: string
          placa: string
          rota_portal_id: string | null
          sm_numero: string | null
          status: string
          updated_at: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          data_rota: string
          detalhes?: Json | null
          erro?: string | null
          id?: string
          placa: string
          rota_portal_id?: string | null
          sm_numero?: string | null
          status?: string
          updated_at?: string
          veiculo_id: string
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          data_rota?: string
          detalhes?: Json | null
          erro?: string | null
          id?: string
          placa?: string
          rota_portal_id?: string | null
          sm_numero?: string | null
          status?: string
          updated_at?: string
          veiculo_id?: string
        }
        Relationships: []
      }
      overhaul_sm_coleta: {
        Row: {
          created_at: string
          criado_por: string | null
          data_rota: string
          detalhes: Json | null
          erro: string | null
          id: string
          ordem_coleta_id: string
          placa: string
          rota_portal_id: string | null
          sm_numero: string | null
          status: string
          tipo_percurso: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          data_rota: string
          detalhes?: Json | null
          erro?: string | null
          id?: string
          ordem_coleta_id: string
          placa: string
          rota_portal_id?: string | null
          sm_numero?: string | null
          status: string
          tipo_percurso: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          data_rota?: string
          detalhes?: Json | null
          erro?: string | null
          id?: string
          ordem_coleta_id?: string
          placa?: string
          rota_portal_id?: string | null
          sm_numero?: string | null
          status?: string
          tipo_percurso?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "overhaul_sm_coleta_ordem_coleta_id_fkey"
            columns: ["ordem_coleta_id"]
            isOneToOne: false
            referencedRelation: "ordens_coleta"
            referencedColumns: ["id"]
          },
        ]
      }
      pandurata_otm_cargas: {
        Row: {
          capturado_em: string
          cidade_destino: string | null
          cliente: string | null
          created_at: string
          custo_frete: number | null
          excluida_em: string | null
          excluida_por: string | null
          fim_viagem: string | null
          id: string
          inicio_viagem: string | null
          motivo_exclusao: string | null
          num_paradas: number | null
          numero_dt: string | null
          numero_ordens: number | null
          ordem_coleta_id: string | null
          paradas: NonNullable<Json>
          peso_bruto_kg: number | null
          peso_liquido_kg: number | null
          qtd_caixas: number | null
          qtd_pallets: number | null
          remessa_id: string | null
          remessas: string[]
          shipment_id: string
          status_agendamento: string | null
          status_tender: string | null
          tipo_carga: string | null
          tipo_equipamento: string | null
          uf_destino: string | null
          valor_mercadoria: number | null
          volume_bruto_m3: number | null
          volume_liquido_m3: number | null
        }
        ComputedFields: never
        Insert: {
          capturado_em?: string
          cidade_destino?: string | null
          cliente?: string | null
          created_at?: string
          custo_frete?: number | null
          excluida_em?: string | null
          excluida_por?: string | null
          fim_viagem?: string | null
          id?: string
          inicio_viagem?: string | null
          motivo_exclusao?: string | null
          num_paradas?: number | null
          numero_dt?: string | null
          numero_ordens?: number | null
          ordem_coleta_id?: string | null
          paradas?: NonNullable<Json>
          peso_bruto_kg?: number | null
          peso_liquido_kg?: number | null
          qtd_caixas?: number | null
          qtd_pallets?: number | null
          remessa_id?: string | null
          remessas?: string[]
          shipment_id: string
          status_agendamento?: string | null
          status_tender?: string | null
          tipo_carga?: string | null
          tipo_equipamento?: string | null
          uf_destino?: string | null
          valor_mercadoria?: number | null
          volume_bruto_m3?: number | null
          volume_liquido_m3?: number | null
        }
        Update: {
          capturado_em?: string
          cidade_destino?: string | null
          cliente?: string | null
          created_at?: string
          custo_frete?: number | null
          excluida_em?: string | null
          excluida_por?: string | null
          fim_viagem?: string | null
          id?: string
          inicio_viagem?: string | null
          motivo_exclusao?: string | null
          num_paradas?: number | null
          numero_dt?: string | null
          numero_ordens?: number | null
          ordem_coleta_id?: string | null
          paradas?: NonNullable<Json>
          peso_bruto_kg?: number | null
          peso_liquido_kg?: number | null
          qtd_caixas?: number | null
          qtd_pallets?: number | null
          remessa_id?: string | null
          remessas?: string[]
          shipment_id?: string
          status_agendamento?: string | null
          status_tender?: string | null
          tipo_carga?: string | null
          tipo_equipamento?: string | null
          uf_destino?: string | null
          valor_mercadoria?: number | null
          volume_bruto_m3?: number | null
          volume_liquido_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pandurata_otm_cargas_ordem_coleta_id_fkey"
            columns: ["ordem_coleta_id"]
            isOneToOne: false
            referencedRelation: "ordens_coleta"
            referencedColumns: ["id"]
          },
        ]
      }
      pandurata_otm_envios: {
        Row: {
          concluido_em: string | null
          creditos_firecrawl: number | null
          creditos_lovable: number | null
          dados: NonNullable<Json>
          dados_anteriores: Json | null
          id: string
          iniciado_em: string
          iniciado_por: string
          mensagem: string | null
          motivo_troca: string | null
          ordem_coleta_id: string
          shipment_id: string
          status: string
          status_portal: string | null
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          creditos_firecrawl?: number | null
          creditos_lovable?: number | null
          dados: NonNullable<Json>
          dados_anteriores?: Json | null
          id?: string
          iniciado_em?: string
          iniciado_por: string
          mensagem?: string | null
          motivo_troca?: string | null
          ordem_coleta_id: string
          shipment_id: string
          status?: string
          status_portal?: string | null
        }
        Update: {
          concluido_em?: string | null
          creditos_firecrawl?: number | null
          creditos_lovable?: number | null
          dados?: NonNullable<Json>
          dados_anteriores?: Json | null
          id?: string
          iniciado_em?: string
          iniciado_por?: string
          mensagem?: string | null
          motivo_troca?: string | null
          ordem_coleta_id?: string
          shipment_id?: string
          status?: string
          status_portal?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pandurata_otm_envios_ordem_coleta_id_fkey"
            columns: ["ordem_coleta_id"]
            isOneToOne: false
            referencedRelation: "ordens_coleta"
            referencedColumns: ["id"]
          },
        ]
      }
      pandurata_otm_execucoes: {
        Row: {
          concluido_em: string | null
          creditos_firecrawl: number | null
          erro: string | null
          gravadas: number | null
          id: string
          iniciado_em: string
          iniciado_por: string | null
          novas: number | null
          restantes: number | null
          sucesso: boolean | null
          total_sem_veiculo: number | null
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          creditos_firecrawl?: number | null
          erro?: string | null
          gravadas?: number | null
          id?: string
          iniciado_em?: string
          iniciado_por?: string | null
          novas?: number | null
          restantes?: number | null
          sucesso?: boolean | null
          total_sem_veiculo?: number | null
        }
        Update: {
          concluido_em?: string | null
          creditos_firecrawl?: number | null
          erro?: string | null
          gravadas?: number | null
          id?: string
          iniciado_em?: string
          iniciado_por?: string | null
          novas?: number | null
          restantes?: number | null
          sucesso?: boolean | null
          total_sem_veiculo?: number | null
        }
        Relationships: []
      }
      paralelo_acessos: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      paralelo_clientes: {
        Row: {
          ativo: boolean
          cnpj: string
          created_at: string
          fiscal: NonNullable<Json>
          id: string
          nome: string
          observacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj: string
          created_at?: string
          fiscal?: NonNullable<Json>
          id?: string
          nome: string
          observacao?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          created_at?: string
          fiscal?: NonNullable<Json>
          id?: string
          nome?: string
          observacao?: string
          updated_at?: string
        }
        Relationships: []
      }
      paralelo_entradas: {
        Row: {
          cidade: string
          cliente: string
          cnpj: string
          created_at: string
          dados: NonNullable<Json>
          data_documento: string | null
          documento: string | null
          fonte_id: string
          id: string
          tipo: string
          uf: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          cliente: string
          cnpj: string
          created_at?: string
          dados?: NonNullable<Json>
          data_documento?: string | null
          documento?: string | null
          fonte_id: string
          id?: string
          tipo: string
          uf: string
        }
        Update: {
          cidade?: string
          cliente?: string
          cnpj?: string
          created_at?: string
          dados?: NonNullable<Json>
          data_documento?: string | null
          documento?: string | null
          fonte_id?: string
          id?: string
          tipo?: string
          uf?: string
        }
        Relationships: []
      }
      paralelo_historico: {
        Row: {
          acao: string
          antes: Json | null
          autor: string | null
          created_at: string
          depois: Json | null
          id: number
          registro_id: string
          tabela: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          autor?: string | null
          created_at?: string
          depois?: Json | null
          id?: never
          registro_id: string
          tabela: string
        }
        Update: {
          acao?: string
          antes?: Json | null
          autor?: string | null
          created_at?: string
          depois?: Json | null
          id?: never
          registro_id?: string
          tabela?: string
        }
        Relationships: []
      }
      paralelo_regioes: {
        Row: {
          ativo: boolean
          calendario: string
          cidades: NonNullable<Json>
          cliente_id: string
          created_at: string
          id: string
          lead_time: number | null
          nome: string
          observacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          calendario?: string
          cidades?: NonNullable<Json>
          cliente_id: string
          created_at?: string
          id?: string
          lead_time?: number | null
          nome: string
          observacao?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          calendario?: string
          cidades?: NonNullable<Json>
          cliente_id?: string
          created_at?: string
          id?: string
          lead_time?: number | null
          nome?: string
          observacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paralelo_regioes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "paralelo_clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      paralelo_tarifas: {
        Row: {
          componentes: NonNullable<Json>
          created_at: string
          faixas: NonNullable<Json>
          fator_cubagem: number | null
          fiscal: NonNullable<Json>
          id: string
          observacao: string
          regiao_id: string
          status: string
          updated_at: string
          vigente_ate: string | null
          vigente_de: string
        }
        ComputedFields: never
        Insert: {
          componentes?: NonNullable<Json>
          created_at?: string
          faixas?: NonNullable<Json>
          fator_cubagem?: number | null
          fiscal?: NonNullable<Json>
          id?: string
          observacao?: string
          regiao_id: string
          status?: string
          updated_at?: string
          vigente_ate?: string | null
          vigente_de: string
        }
        Update: {
          componentes?: NonNullable<Json>
          created_at?: string
          faixas?: NonNullable<Json>
          fator_cubagem?: number | null
          fiscal?: NonNullable<Json>
          id?: string
          observacao?: string
          regiao_id?: string
          status?: string
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Relationships: [
          {
            foreignKeyName: "paralelo_tarifas_regiao_id_fkey"
            columns: ["regiao_id"]
            isOneToOne: false
            referencedRelation: "paralelo_regioes"
            referencedColumns: ["id"]
          },
        ]
      }
      posicoes_gps: {
        Row: {
          accuracy: number | null
          client_ts: string | null
          heartbeat: boolean
          id: string
          latitude: number
          longitude: number
          monitoramento_rota_id: string
          registrado_em: string
          source: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          client_ts?: string | null
          heartbeat?: boolean
          id?: string
          latitude: number
          longitude: number
          monitoramento_rota_id: string
          registrado_em?: string
          source?: string
        }
        Update: {
          accuracy?: number | null
          client_ts?: string | null
          heartbeat?: boolean
          id?: string
          latitude?: number
          longitude?: number
          monitoramento_rota_id?: string
          registrado_em?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "posicoes_gps_monitoramento_rota_id_fkey"
            columns: ["monitoramento_rota_id"]
            isOneToOne: false
            referencedRelation: "monitoramento_rotas"
            referencedColumns: ["id"]
          },
        ]
      }
      prefatura_auditoria: {
        Row: {
          acao: string
          created_at: string
          detalhes: Json | null
          id: string
          prefatura_id: string
          prefatura_item_id: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          detalhes?: Json | null
          id?: string
          prefatura_id: string
          prefatura_item_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          detalhes?: Json | null
          id?: string
          prefatura_id?: string
          prefatura_item_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prefatura_auditoria_prefatura_id_fkey"
            columns: ["prefatura_id"]
            isOneToOne: false
            referencedRelation: "prefaturas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prefatura_auditoria_prefatura_item_id_fkey"
            columns: ["prefatura_item_id"]
            isOneToOne: false
            referencedRelation: "prefatura_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      prefatura_conciliacao: {
        Row: {
          conferido_em: string | null
          conferido_por: string | null
          created_at: string
          cte_id: string | null
          divergencias: NonNullable<Json>
          id: string
          matched_by: string | null
          nf_id: string | null
          observacao_manual: string | null
          prefatura_id: string
          prefatura_item_id: string
          status_conciliacao: string
          tolerancia_aplicada: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conferido_em?: string | null
          conferido_por?: string | null
          created_at?: string
          cte_id?: string | null
          divergencias?: NonNullable<Json>
          id?: string
          matched_by?: string | null
          nf_id?: string | null
          observacao_manual?: string | null
          prefatura_id: string
          prefatura_item_id: string
          status_conciliacao?: string
          tolerancia_aplicada?: Json | null
          updated_at?: string
        }
        Update: {
          conferido_em?: string | null
          conferido_por?: string | null
          created_at?: string
          cte_id?: string | null
          divergencias?: NonNullable<Json>
          id?: string
          matched_by?: string | null
          nf_id?: string | null
          observacao_manual?: string | null
          prefatura_id?: string
          prefatura_item_id?: string
          status_conciliacao?: string
          tolerancia_aplicada?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prefatura_conciliacao_prefatura_id_fkey"
            columns: ["prefatura_id"]
            isOneToOne: false
            referencedRelation: "prefaturas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prefatura_conciliacao_prefatura_item_id_fkey"
            columns: ["prefatura_item_id"]
            isOneToOne: true
            referencedRelation: "prefatura_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      prefatura_itens: {
        Row: {
          chave_acesso_cliente: string | null
          cnpj_destinatario_cliente: string | null
          cnpj_emitente_cliente: string | null
          created_at: string
          data_emissao_cliente: string | null
          documento_transporte_cliente: string | null
          id: string
          linha_arquivo: number | null
          numero_nf_cliente: string | null
          peso_cliente: number | null
          prefatura_id: string
          raw_jsonb: Json | null
          referencia_interna_cliente: string | null
          serie_cliente: string | null
          valor_frete_cliente: number | null
          valor_nf_cliente: number | null
          volumes_cliente: number | null
        }
        ComputedFields: never
        Insert: {
          chave_acesso_cliente?: string | null
          cnpj_destinatario_cliente?: string | null
          cnpj_emitente_cliente?: string | null
          created_at?: string
          data_emissao_cliente?: string | null
          documento_transporte_cliente?: string | null
          id?: string
          linha_arquivo?: number | null
          numero_nf_cliente?: string | null
          peso_cliente?: number | null
          prefatura_id: string
          raw_jsonb?: Json | null
          referencia_interna_cliente?: string | null
          serie_cliente?: string | null
          valor_frete_cliente?: number | null
          valor_nf_cliente?: number | null
          volumes_cliente?: number | null
        }
        Update: {
          chave_acesso_cliente?: string | null
          cnpj_destinatario_cliente?: string | null
          cnpj_emitente_cliente?: string | null
          created_at?: string
          data_emissao_cliente?: string | null
          documento_transporte_cliente?: string | null
          id?: string
          linha_arquivo?: number | null
          numero_nf_cliente?: string | null
          peso_cliente?: number | null
          prefatura_id?: string
          raw_jsonb?: Json | null
          referencia_interna_cliente?: string | null
          serie_cliente?: string | null
          valor_frete_cliente?: number | null
          valor_nf_cliente?: number | null
          volumes_cliente?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "prefatura_itens_prefatura_id_fkey"
            columns: ["prefatura_id"]
            isOneToOne: false
            referencedRelation: "prefaturas"
            referencedColumns: ["id"]
          },
        ]
      }
      prefaturas: {
        Row: {
          arquivo_origem_nome: string | null
          cliente_cnpj: string
          cliente_nome: string | null
          created_at: string
          criado_por: string | null
          data_recebimento: string
          id: string
          import_batch_id: string | null
          numero_prefatura_cliente: string | null
          observacao: string | null
          periodo_fim: string | null
          periodo_inicio: string | null
          status: string
          total_itens: number
          total_valor_frete_cliente: number
          total_valor_nf_cliente: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_origem_nome?: string | null
          cliente_cnpj: string
          cliente_nome?: string | null
          created_at?: string
          criado_por?: string | null
          data_recebimento?: string
          id?: string
          import_batch_id?: string | null
          numero_prefatura_cliente?: string | null
          observacao?: string | null
          periodo_fim?: string | null
          periodo_inicio?: string | null
          status?: string
          total_itens?: number
          total_valor_frete_cliente?: number
          total_valor_nf_cliente?: number
          updated_at?: string
        }
        Update: {
          arquivo_origem_nome?: string | null
          cliente_cnpj?: string
          cliente_nome?: string | null
          created_at?: string
          criado_por?: string | null
          data_recebimento?: string
          id?: string
          import_batch_id?: string | null
          numero_prefatura_cliente?: string | null
          observacao?: string | null
          periodo_fim?: string | null
          periodo_inicio?: string | null
          status?: string
          total_itens?: number
          total_valor_frete_cliente?: number
          total_valor_nf_cliente?: number
          updated_at?: string
        }
        Relationships: []
      }
      produtos: {
        Row: {
          altura_mm: number | null
          altura_pallet_mm: number | null
          ativo: boolean
          caixas_por_pallet: number | null
          camadas: number | null
          categoria: string | null
          cest: string | null
          classe_risco: string | null
          cnpj_embarcador: string | null
          codigo: string
          codigo_alternativo: string | null
          comprimento_mm: number | null
          controla_lote: boolean
          controla_validade: boolean
          created_at: string
          created_by: string | null
          descricao: string
          dun14: string | null
          ean_mcu: string | null
          ean_rsu: string | null
          ean_tdu: string | null
          embarcador_id: string | null
          empilhamento_max: number | null
          empilhavel: boolean
          faixa_temperatura: string
          fragil: boolean
          hierarquia_produto: string | null
          id: string
          largura_mm: number | null
          lastro: number | null
          marca: string | null
          ncm: string | null
          observacao: string | null
          onu_numero: string | null
          origem_cadastro: string
          peso_bruto_cx_kg: number | null
          peso_bruto_un_kg: number | null
          peso_liquido_cx_kg: number | null
          peso_pallet_kg: number | null
          produto_perigoso: boolean
          qtd_mcu_por_tdu: number | null
          qtd_rsu_por_tdu: number | null
          rascunho: boolean
          regra_giro: string
          segmento: string | null
          sensivel_furto: boolean
          shelf_life_dias: number | null
          shelf_life_min_expedicao_dias: number | null
          shelf_life_min_recebimento_dias: number | null
          status_comercial: string | null
          temperatura_max_c: number | null
          temperatura_min_c: number | null
          termo_sensivel: boolean
          tipo_pallet: string | null
          unidade: string | null
          updated_at: string
          valor_unitario_ref: number | null
          volume_calculado: boolean
          volume_m3: number | null
        }
        ComputedFields: never
        Insert: {
          altura_mm?: number | null
          altura_pallet_mm?: number | null
          ativo?: boolean
          caixas_por_pallet?: number | null
          camadas?: number | null
          categoria?: string | null
          cest?: string | null
          classe_risco?: string | null
          cnpj_embarcador?: string | null
          codigo: string
          codigo_alternativo?: string | null
          comprimento_mm?: number | null
          controla_lote?: boolean
          controla_validade?: boolean
          created_at?: string
          created_by?: string | null
          descricao: string
          dun14?: string | null
          ean_mcu?: string | null
          ean_rsu?: string | null
          ean_tdu?: string | null
          embarcador_id?: string | null
          empilhamento_max?: number | null
          empilhavel?: boolean
          faixa_temperatura?: string
          fragil?: boolean
          hierarquia_produto?: string | null
          id?: string
          largura_mm?: number | null
          lastro?: number | null
          marca?: string | null
          ncm?: string | null
          observacao?: string | null
          onu_numero?: string | null
          origem_cadastro?: string
          peso_bruto_cx_kg?: number | null
          peso_bruto_un_kg?: number | null
          peso_liquido_cx_kg?: number | null
          peso_pallet_kg?: number | null
          produto_perigoso?: boolean
          qtd_mcu_por_tdu?: number | null
          qtd_rsu_por_tdu?: number | null
          rascunho?: boolean
          regra_giro?: string
          segmento?: string | null
          sensivel_furto?: boolean
          shelf_life_dias?: number | null
          shelf_life_min_expedicao_dias?: number | null
          shelf_life_min_recebimento_dias?: number | null
          status_comercial?: string | null
          temperatura_max_c?: number | null
          temperatura_min_c?: number | null
          termo_sensivel?: boolean
          tipo_pallet?: string | null
          unidade?: string | null
          updated_at?: string
          valor_unitario_ref?: number | null
          volume_calculado?: boolean
          volume_m3?: number | null
        }
        Update: {
          altura_mm?: number | null
          altura_pallet_mm?: number | null
          ativo?: boolean
          caixas_por_pallet?: number | null
          camadas?: number | null
          categoria?: string | null
          cest?: string | null
          classe_risco?: string | null
          cnpj_embarcador?: string | null
          codigo?: string
          codigo_alternativo?: string | null
          comprimento_mm?: number | null
          controla_lote?: boolean
          controla_validade?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string
          dun14?: string | null
          ean_mcu?: string | null
          ean_rsu?: string | null
          ean_tdu?: string | null
          embarcador_id?: string | null
          empilhamento_max?: number | null
          empilhavel?: boolean
          faixa_temperatura?: string
          fragil?: boolean
          hierarquia_produto?: string | null
          id?: string
          largura_mm?: number | null
          lastro?: number | null
          marca?: string | null
          ncm?: string | null
          observacao?: string | null
          onu_numero?: string | null
          origem_cadastro?: string
          peso_bruto_cx_kg?: number | null
          peso_bruto_un_kg?: number | null
          peso_liquido_cx_kg?: number | null
          peso_pallet_kg?: number | null
          produto_perigoso?: boolean
          qtd_mcu_por_tdu?: number | null
          qtd_rsu_por_tdu?: number | null
          rascunho?: boolean
          regra_giro?: string
          segmento?: string | null
          sensivel_furto?: boolean
          shelf_life_dias?: number | null
          shelf_life_min_expedicao_dias?: number | null
          shelf_life_min_recebimento_dias?: number | null
          status_comercial?: string | null
          temperatura_max_c?: number | null
          temperatura_min_c?: number | null
          termo_sensivel?: boolean
          tipo_pallet?: string | null
          unidade?: string | null
          updated_at?: string
          valor_unitario_ref?: number | null
          volume_calculado?: boolean
          volume_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "produtos_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ativo: boolean
          created_at: string
          email: string
          full_name: string | null
          id: string
          pode_divergencia: boolean
          promovido_por: string | null
          role: Database["public"]["Enums"]["app_role"]
          role_anterior: Database["public"]["Enums"]["app_role"] | null
          role_expira_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          pode_divergencia?: boolean
          promovido_por?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          role_anterior?: Database["public"]["Enums"]["app_role"] | null
          role_expira_em?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          pode_divergencia?: boolean
          promovido_por?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          role_anterior?: Database["public"]["Enums"]["app_role"] | null
          role_expira_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      relatorios_canhotos_destinatarios: {
        Row: {
          ativo: boolean
          created_at: string
          email: string
          id: string
          nome: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          email: string
          id?: string
          nome?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          email?: string
          id?: string
          nome?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      relatorios_canhotos_diarios: {
        Row: {
          created_at: string
          data_referencia: string
          enviado_em: string | null
          erro: string | null
          gerado_em: string | null
          id: string
          itens: Json | null
          pdf_bytes: number | null
          pdf_path: string | null
          progresso_offset: number
          status: string
          total_com_canhoto: number
          total_entregas: number
          total_sem_canhoto: number
          updated_at: string
          xlsx_bytes: number | null
          xlsx_path: string | null
          zip_bytes: number | null
          zip_partes: NonNullable<Json>
          zip_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_referencia: string
          enviado_em?: string | null
          erro?: string | null
          gerado_em?: string | null
          id?: string
          itens?: Json | null
          pdf_bytes?: number | null
          pdf_path?: string | null
          progresso_offset?: number
          status?: string
          total_com_canhoto?: number
          total_entregas?: number
          total_sem_canhoto?: number
          updated_at?: string
          xlsx_bytes?: number | null
          xlsx_path?: string | null
          zip_bytes?: number | null
          zip_partes?: NonNullable<Json>
          zip_path?: string | null
        }
        Update: {
          created_at?: string
          data_referencia?: string
          enviado_em?: string | null
          erro?: string | null
          gerado_em?: string | null
          id?: string
          itens?: Json | null
          pdf_bytes?: number | null
          pdf_path?: string | null
          progresso_offset?: number
          status?: string
          total_com_canhoto?: number
          total_entregas?: number
          total_sem_canhoto?: number
          updated_at?: string
          xlsx_bytes?: number | null
          xlsx_path?: string | null
          zip_bytes?: number | null
          zip_partes?: NonNullable<Json>
          zip_path?: string | null
        }
        Relationships: []
      }
      roteirizacao_cancelamentos: {
        Row: {
          cancelado_em: string
          cancelado_por: string
          data_rota: string
          id: string
          motivo: string
          motorista: string | null
          nfs: NonNullable<Json>
          placa: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          cancelado_em?: string
          cancelado_por: string
          data_rota: string
          id?: string
          motivo: string
          motorista?: string | null
          nfs?: NonNullable<Json>
          placa: string
          veiculo_id: string
        }
        Update: {
          cancelado_em?: string
          cancelado_por?: string
          data_rota?: string
          id?: string
          motivo?: string
          motorista?: string | null
          nfs?: NonNullable<Json>
          placa?: string
          veiculo_id?: string
        }
        Relationships: []
      }
      roteirizacao_paradas: {
        Row: {
          cnpj_destinatario: string
          confianca_coordenada: number | null
          distancia_anterior_km: number | null
          endereco_completo: string | null
          id: string
          latitude: number | null
          longitude: number | null
          ordem: number
          origem_coordenada:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg: number | null
          razao_social: string | null
          roteirizacao_id: string
          tempo_anterior_min: number | null
          total_caixas: number | null
          total_nfs: number | null
          volume_total_m3: number | null
        }
        ComputedFields: never
        Insert: {
          cnpj_destinatario: string
          confianca_coordenada?: number | null
          distancia_anterior_km?: number | null
          endereco_completo?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          ordem: number
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg?: number | null
          razao_social?: string | null
          roteirizacao_id: string
          tempo_anterior_min?: number | null
          total_caixas?: number | null
          total_nfs?: number | null
          volume_total_m3?: number | null
        }
        Update: {
          cnpj_destinatario?: string
          confianca_coordenada?: number | null
          distancia_anterior_km?: number | null
          endereco_completo?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          ordem?: number
          origem_coordenada?:
            | Database["public"]["Enums"]["origem_coordenada"]
            | null
          peso_total_kg?: number | null
          razao_social?: string | null
          roteirizacao_id?: string
          tempo_anterior_min?: number | null
          total_caixas?: number | null
          total_nfs?: number | null
          volume_total_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "roteirizacao_paradas_roteirizacao_id_fkey"
            columns: ["roteirizacao_id"]
            isOneToOne: false
            referencedRelation: "roteirizacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      roteirizacoes: {
        Row: {
          carga_id: string
          created_at: string
          created_by: string | null
          distancia_total_km: number | null
          id: string
          peso_total_kg: number | null
          ponto_inicial_lat: number | null
          ponto_inicial_lng: number | null
          ponto_inicial_nome: string | null
          status: string | null
          tempo_estimado_min: number | null
          volume_total_m3: number | null
        }
        ComputedFields: never
        Insert: {
          carga_id: string
          created_at?: string
          created_by?: string | null
          distancia_total_km?: number | null
          id?: string
          peso_total_kg?: number | null
          ponto_inicial_lat?: number | null
          ponto_inicial_lng?: number | null
          ponto_inicial_nome?: string | null
          status?: string | null
          tempo_estimado_min?: number | null
          volume_total_m3?: number | null
        }
        Update: {
          carga_id?: string
          created_at?: string
          created_by?: string | null
          distancia_total_km?: number | null
          id?: string
          peso_total_kg?: number | null
          ponto_inicial_lat?: number | null
          ponto_inicial_lng?: number | null
          ponto_inicial_nome?: string | null
          status?: string | null
          tempo_estimado_min?: number | null
          volume_total_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "roteirizacoes_carga_id_fkey"
            columns: ["carga_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
        ]
      }
      sugestoes_coordenada: {
        Row: {
          ambigua: boolean
          clientes_vizinhos_200m: Json | null
          cluster_lat: number
          cluster_lng: number
          confianca_atual: number | null
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          destinatario_id: string
          distancia_atual_metros: number | null
          endereco_id: string | null
          id: string
          motivo_ambiguidade: string | null
          motivo_rejeicao: string | null
          num_pings: number
          num_placas_distintas: number | null
          num_rotas_distintas: number
          observacao: string | null
          origem_atual: Database["public"]["Enums"]["origem_coordenada"] | null
          primeira_visita: string
          raio_cluster_metros: number
          status: string
          ultima_visita: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambigua?: boolean
          clientes_vizinhos_200m?: Json | null
          cluster_lat: number
          cluster_lng: number
          confianca_atual?: number | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          destinatario_id: string
          distancia_atual_metros?: number | null
          endereco_id?: string | null
          id?: string
          motivo_ambiguidade?: string | null
          motivo_rejeicao?: string | null
          num_pings: number
          num_placas_distintas?: number | null
          num_rotas_distintas: number
          observacao?: string | null
          origem_atual?: Database["public"]["Enums"]["origem_coordenada"] | null
          primeira_visita: string
          raio_cluster_metros: number
          status?: string
          ultima_visita: string
          updated_at?: string
        }
        Update: {
          ambigua?: boolean
          clientes_vizinhos_200m?: Json | null
          cluster_lat?: number
          cluster_lng?: number
          confianca_atual?: number | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          destinatario_id?: string
          distancia_atual_metros?: number | null
          endereco_id?: string | null
          id?: string
          motivo_ambiguidade?: string | null
          motivo_rejeicao?: string | null
          num_pings?: number
          num_placas_distintas?: number | null
          num_rotas_distintas?: number
          observacao?: string | null
          origem_atual?: Database["public"]["Enums"]["origem_coordenada"] | null
          primeira_visita?: string
          raio_cluster_metros?: number
          status?: string
          ultima_visita?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sugestoes_coordenada_destinatario_id_fkey"
            columns: ["destinatario_id"]
            isOneToOne: false
            referencedRelation: "destinatarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sugestoes_coordenada_endereco_id_fkey"
            columns: ["endereco_id"]
            isOneToOne: false
            referencedRelation: "destinatario_enderecos"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string | null
        }
        Relationships: []
      }
      tabelas_frete: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          embarcador_id: string
          frete_minimo: number | null
          id: string
          moeda: string
          nome: string
          observacoes: string | null
          updated_at: string
          vigente_ate: string | null
          vigente_de: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          embarcador_id: string
          frete_minimo?: number | null
          id?: string
          moeda?: string
          nome: string
          observacoes?: string | null
          updated_at?: string
          vigente_ate?: string | null
          vigente_de: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          embarcador_id?: string
          frete_minimo?: number | null
          id?: string
          moeda?: string
          nome?: string
          observacoes?: string | null
          updated_at?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Relationships: [
          {
            foreignKeyName: "tabelas_frete_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
      tabelas_frete_faixas: {
        Row: {
          adicional_cte: number | null
          advalorem_percentual: number | null
          created_at: string
          gris_percentual: number | null
          id: string
          observacoes: string | null
          pedagio_por_100kg: number | null
          peso_max_kg: number | null
          peso_min_kg: number
          tabela_id: string
          tarifa_fixa: number | null
          tarifa_por_ton: number | null
          tipo_carga: string
          zona: string
        }
        ComputedFields: never
        Insert: {
          adicional_cte?: number | null
          advalorem_percentual?: number | null
          created_at?: string
          gris_percentual?: number | null
          id?: string
          observacoes?: string | null
          pedagio_por_100kg?: number | null
          peso_max_kg?: number | null
          peso_min_kg?: number
          tabela_id: string
          tarifa_fixa?: number | null
          tarifa_por_ton?: number | null
          tipo_carga: string
          zona: string
        }
        Update: {
          adicional_cte?: number | null
          advalorem_percentual?: number | null
          created_at?: string
          gris_percentual?: number | null
          id?: string
          observacoes?: string | null
          pedagio_por_100kg?: number | null
          peso_max_kg?: number | null
          peso_min_kg?: number
          tabela_id?: string
          tarifa_fixa?: number | null
          tarifa_por_ton?: number | null
          tipo_carga?: string
          zona?: string
        }
        Relationships: [
          {
            foreignKeyName: "tabelas_frete_faixas_tabela_id_fkey"
            columns: ["tabela_id"]
            isOneToOne: false
            referencedRelation: "tabelas_frete"
            referencedColumns: ["id"]
          },
        ]
      }
      veiculo_nfs: {
        Row: {
          carga_origem_id: string
          created_at: string
          id: string
          nf_id: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          carga_origem_id: string
          created_at?: string
          id?: string
          nf_id: string
          veiculo_id: string
        }
        Update: {
          carga_origem_id?: string
          created_at?: string
          id?: string
          nf_id?: string
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "veiculo_nfs_carga_origem_id_fkey"
            columns: ["carga_origem_id"]
            isOneToOne: false
            referencedRelation: "cargas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veiculo_nfs_nf_id_fkey"
            columns: ["nf_id"]
            isOneToOne: true
            referencedRelation: "notas_fiscais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veiculo_nfs_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      veiculos: {
        Row: {
          access_code: string | null
          capacidade_kg: number | null
          capacidade_m3: number | null
          combustivel: string | null
          conferencia_externa_com_pendencia: boolean
          conferencia_externa_fechada_em: string | null
          conferencia_externa_fechada_por: string | null
          conferencia_externa_pendencia_motivo: string | null
          conferencia_interna_com_pendencia: boolean
          conferencia_interna_fechada_em: string | null
          conferencia_interna_fechada_por: string | null
          conferencia_interna_pendencia_motivo: string | null
          created_at: string
          created_by: string | null
          data: string
          id: string
          motorista: string | null
          pernoite: boolean
          pernoite_origem_id: string | null
          placa: string
          prestacao_contas_em: string | null
          prestacao_contas_obs: string | null
          prestacao_contas_por: string | null
          proprietario_cnpj_cpf: string | null
          proprietario_ie: string | null
          proprietario_razao: string | null
          proprietario_rntrc: string | null
          proprietario_tipo: string | null
          proprietario_uf: string | null
          renavam: string | null
          status: string
          tara_kg: number | null
          tipo_carroceria: string | null
          tipo_rodado: string | null
          uf_licenciamento: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          capacidade_kg?: number | null
          capacidade_m3?: number | null
          combustivel?: string | null
          conferencia_externa_com_pendencia?: boolean
          conferencia_externa_fechada_em?: string | null
          conferencia_externa_fechada_por?: string | null
          conferencia_externa_pendencia_motivo?: string | null
          conferencia_interna_com_pendencia?: boolean
          conferencia_interna_fechada_em?: string | null
          conferencia_interna_fechada_por?: string | null
          conferencia_interna_pendencia_motivo?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          motorista?: string | null
          pernoite?: boolean
          pernoite_origem_id?: string | null
          placa: string
          prestacao_contas_em?: string | null
          prestacao_contas_obs?: string | null
          prestacao_contas_por?: string | null
          proprietario_cnpj_cpf?: string | null
          proprietario_ie?: string | null
          proprietario_razao?: string | null
          proprietario_rntrc?: string | null
          proprietario_tipo?: string | null
          proprietario_uf?: string | null
          renavam?: string | null
          status?: string
          tara_kg?: number | null
          tipo_carroceria?: string | null
          tipo_rodado?: string | null
          uf_licenciamento?: string | null
          updated_at?: string
        }
        Update: {
          access_code?: string | null
          capacidade_kg?: number | null
          capacidade_m3?: number | null
          combustivel?: string | null
          conferencia_externa_com_pendencia?: boolean
          conferencia_externa_fechada_em?: string | null
          conferencia_externa_fechada_por?: string | null
          conferencia_externa_pendencia_motivo?: string | null
          conferencia_interna_com_pendencia?: boolean
          conferencia_interna_fechada_em?: string | null
          conferencia_interna_fechada_por?: string | null
          conferencia_interna_pendencia_motivo?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          motorista?: string | null
          pernoite?: boolean
          pernoite_origem_id?: string | null
          placa?: string
          prestacao_contas_em?: string | null
          prestacao_contas_obs?: string | null
          prestacao_contas_por?: string | null
          proprietario_cnpj_cpf?: string | null
          proprietario_ie?: string | null
          proprietario_razao?: string | null
          proprietario_rntrc?: string | null
          proprietario_tipo?: string | null
          proprietario_uf?: string | null
          renavam?: string | null
          status?: string
          tara_kg?: number | null
          tipo_carroceria?: string | null
          tipo_rodado?: string | null
          uf_licenciamento?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      zonas_entrega: {
        Row: {
          ativo: boolean
          codigo_municipio_ibge: string | null
          created_at: string
          embarcador_id: string | null
          id: string
          municipio: string
          uf: string
          updated_at: string
          zona: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo_municipio_ibge?: string | null
          created_at?: string
          embarcador_id?: string | null
          id?: string
          municipio: string
          uf: string
          updated_at?: string
          zona: string
        }
        Update: {
          ativo?: boolean
          codigo_municipio_ibge?: string | null
          created_at?: string
          embarcador_id?: string | null
          id?: string
          municipio?: string
          uf?: string
          updated_at?: string
          zona?: string
        }
        Relationships: [
          {
            foreignKeyName: "zonas_entrega_embarcador_id_fkey"
            columns: ["embarcador_id"]
            isOneToOne: false
            referencedRelation: "embarcadores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      agente_gerencial_catalogos: {
        Row: {
          dados: Json | null
          dataset: string | null
          row_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      agente_gerencial_dados: {
        Row: {
          dados: Json | null
          data_ref: string | null
          dataset: string | null
          row_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_apk_heartbeat_atual: {
        Row: {
          app_version: string | null
          bateria_pct: number | null
          estado: string | null
          motorista_user_id: string | null
          otimizacao_bateria: string | null
          permissao_localizacao: string | null
          placa: string | null
          recebido_em: string | null
          segundos_desde_ultimo: number | null
          ultimo_gps_em: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_diagnostico_paradas_v3: {
        Row: {
          classificacao_v3: string | null
          monitoramento_rota_id: string | null
          parada_id: string | null
          pings_dentro: number | null
          total_pings: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "monitoramento_paradas_monitoramento_rota_id_fkey"
            columns: ["monitoramento_rota_id"]
            isOneToOne: false
            referencedRelation: "monitoramento_rotas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_dias_uteis: {
        Args: { p_base: string; p_dias: number }
        Returns: string
      }
      adicionar_nfs_carga: { Args: { payload: Json }; Returns: Json }
      agente_cruzar_nfs: { Args: { p_nfs: string[] }; Returns: Json }
      agente_gerencial_consultar: {
        Args: {
          p_dataset: string
          p_filtros?: Json
          p_fim: string
          p_inicio: string
          p_offset?: number
        }
        Returns: {
          dados: Json
          row_id: string
        }[]
      }
      agente_gerencial_relatorio: {
        Args: {
          p_conversa: string
          p_dataset: string
          p_filtros?: Json
          p_fim: string
          p_inicio: string
          p_token: string
        }
        Returns: Json
      }
      agente_gerencial_reservar: {
        Args: { p_conversa: string }
        Returns: boolean
      }
      agente_gerencial_reservar_execucao: {
        Args: { p_conversa: string }
        Returns: string
      }
      agente_otd_conferir: { Args: { p_nfs: string[] }; Returns: Json }
      aplicar_baixa_retroativa: {
        Args: { p_dry_run?: boolean; p_origem?: string; p_rows: Json }
        Returns: Json
      }
      aplicar_cubagem_produtos_nf: {
        Args: { p_dias?: number; p_simular?: boolean }
        Returns: Json
      }
      aprovar_sugestao_coordenada: {
        Args: { p_sugestao_id: string }
        Returns: Json
      }
      can_view_veiculo: { Args: { p_veiculo_id: string }; Returns: boolean }
      cancelar_divergencia_cliente: {
        Args: { p_id: string; p_motivo: string }
        Returns: undefined
      }
      cancelar_divergencia_recebimento: {
        Args: { p_id: string; p_motivo: string }
        Returns: Json
      }
      cancelar_roteirizacao: {
        Args: { _motivo: string; _veiculo_id: string }
        Returns: Json
      }
      canhoto_prazo_vencido: {
        Args: { p_dias_uteis?: number; p_marcado_em: string }
        Returns: boolean
      }
      conciliar_veiculo_ibac: {
        Args: { p_veiculo_id: string }
        Returns: {
          baixa_id: string
          classificacao: string
          cnpj_destinatario: string
          conferencia_status: string
          dest_cidade: string
          dest_razao_social: string
          em_escopo_ibac: boolean
          enviado_em: string
          gravidade: string
          nf_id: string
          numero_nf: string
          ocorrencia: string
          queue_erro: string
          queue_status: string
          status_baixa: string
          tem_foto: boolean
        }[]
      }
      conferencia_externa_status_veiculo: {
        Args: { p_veiculo_id: string }
        Returns: Json
      }
      conferencia_interna_status_veiculo: {
        Args: { p_veiculo_id: string }
        Returns: Json
      }
      confianca_origem: {
        Args: { origem: Database["public"]["Enums"]["origem_coordenada"] }
        Returns: number
      }
      contar_canhotos_pendentes: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      criar_convite_operador: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      definir_lacre_carga: {
        Args: { p_carga_id: string; p_lacre: string }
        Returns: undefined
      }
      detectar_paradas_nao_programadas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      detectar_paradas_suspeitas: {
        Args: { p_rota_id: string }
        Returns: {
          classificacao: string
          cluster_num: number
          distancia_parada_m: number
          duracao_min: number
          fim: string
          inicio: string
          latitude: number
          longitude: number
          parada_ordem: number
          parada_planejada_id: string
          parada_razao_social: string
          pontos: number
        }[]
      }
      docile_api_enfileirar: { Args: { p_desde: string }; Returns: number }
      e_dia_util_rj: { Args: { p_data: string }; Returns: boolean }
      editar_divergencia: {
        Args: {
          p_c_prod: string
          p_fotos?: string[]
          p_id: string
          p_motivo: string
          p_observacao: string
          p_origem: string
          p_qtd_recebida?: number
          p_quantidade: number
          p_retorno_cd?: string
          p_tipo: string
          p_x_prod?: string
        }
        Returns: Json
      }
      embarcador_divergencia_cliente: {
        Args: { p_cnpj: string }
        Returns: string
      }
      enriquecer_cadastros_fiscais_lote: {
        Args: { payload: Json }
        Returns: Json
      }
      ensure_audit_log_partition: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      excluir_carga_pendente_pandurata: {
        Args: { _id: string; _motivo: string }
        Returns: undefined
      }
      fechar_conferencia_interna_veiculo: {
        Args: { p_forcar?: boolean; p_motivo?: string; p_veiculo_id: string }
        Returns: Json
      }
      fechar_conferencia_veiculo: {
        Args: { p_forcar?: boolean; p_motivo?: string; p_veiculo_id: string }
        Returns: Json
      }
      feriados_rj: { Args: { p_ano: number }; Returns: string[] }
      fn_ibac_enqueue: {
        Args: {
          p_baixa_id: string
          p_carga_id: string
          p_chave_acesso: string
          p_evento: string
          p_nf_id: string
          p_payload: Json
        }
        Returns: undefined
      }
      fn_nfev_actor: {
        Args: Record<PropertyKey, never>
        Returns: {
          ator_id: string
          ator_nome: string
        }[]
      }
      fn_nfev_insert: {
        Args: {
          p_ator_id: string
          p_ator_nome: string
          p_dedupe_key: string
          p_nf_id: string
          p_ocorrido_em: string
          p_origem: string
          p_payload: Json
          p_tipo: string
        }
        Returns: undefined
      }
      fn_relatorio_canhotos_kick: {
        Args: { p_dia: string; p_email?: boolean }
        Returns: undefined
      }
      gerar_sugestoes_dwell_factual: {
        Args: Record<PropertyKey, never>
        Returns: {
          ambiguas: number
          descartadas_accuracy: number
          descartadas_confianca: number
          descartadas_consistencia: number
          descartadas_dwell: number
          descartadas_recorrencia: number
          geradas: number
        }[]
      }
      get_cargas_com_contagens: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          created_by: string
          data: string
          id: string
          import_batch_id: string
          itens_count: number
          motorista: string
          nfs_count: number
          numero_carga: string
          observacao: string
          operador_responsavel: string
          placa: string
          status: Database["public"]["Enums"]["load_status"]
          tipo_carga: string
          updated_at: string
        }[]
      }
      get_conferencia_progress: { Args: { p_carga_id: string }; Returns: Json }
      has_profile: { Args: Record<PropertyKey, never>; Returns: boolean }
      haversine_metros: {
        Args: { lat1: number; lat2: number; lon1: number; lon2: number }
        Returns: number
      }
      ibac_reservar_correcao: {
        Args: { p_chave: string; p_token: string }
        Returns: boolean
      }
      importar_carga_xml_lote: { Args: { payload: Json }; Returns: Json }
      importar_produtos_lote: { Args: { payload: Json }; Returns: Json }
      integracao_disparar: {
        Args: { p_integracao: string; p_tentativa: number }
        Returns: number
      }
      integracao_retry_agendar: {
        Args: { p_integracao: string; p_tentativa: number }
        Returns: undefined
      }
      integracao_retry_cancelar: {
        Args: { p_integracao: string }
        Returns: undefined
      }
      is_active_operator: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { _user_id: string }; Returns: boolean }
      is_carga_operator: { Args: { p_carga_id: string }; Returns: boolean }
      limpar_conferencia_nf: { Args: { p_numero_nf: string }; Returns: Json }
      listar_audit_log: {
        Args: {
          p_action?: string
          p_data_fim?: string
          p_data_inicio?: string
          p_entity_id?: string
          p_entity_type?: string
          p_limit?: number
          p_offset?: number
          p_user_id?: string
        }
        Returns: Json
      }
      listar_canhotos_pendentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          baixa_id: string
          cnpj_emitente: string
          data_rota: string
          dest_cidade: string
          dest_razao_social: string
          dias_corridos: number
          embarcador: string
          marcado_em: string
          marcado_por_nome: string
          motivo: string
          motorista: string
          nf_id: string
          numero_nf: string
          observacao: string
          ocorrencia: string
          origem: string
          placa: string
          prazo_vencido: boolean
          registrado_em: string
          veiculo_id: string
        }[]
      }
      listar_cidades_atendidas: {
        Args: { _embarcador_id: string }
        Returns: {
          municipio: string
          total_clientes: number
          total_nfs: number
          uf: string
          ultima_emissao: string
        }[]
      }
      listar_cidades_base: {
        Args: { _embarcador_id: string; _todas?: boolean }
        Returns: {
          atendida: boolean
          municipio: string
          total_clientes: number
          total_nfs: number
          uf: string
          ultima_emissao: string
        }[]
      }
      medir_espaco_banco: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      nf_calcular_termo_sensivel: { Args: { _nf_id: string }; Returns: boolean }
      nf_falta_total_cliente: { Args: { _nf: string }; Returns: boolean }
      nf_raiz_chocolate_total: { Args: { _cnpj: string }; Returns: boolean }
      okentrega_reservar_item: {
        Args: { p_queue_id?: string }
        Returns: {
          ambiente: string
          baixa_id: string | null
          chave_acesso: string | null
          conciliado_em: string | null
          created_at: string
          enviado_em: string | null
          erro_mensagem: string | null
          id: string
          imagem_enviada_path: string | null
          imagem_origem: string | null
          motivo_recusa: string | null
          nf_id: string | null
          numero_nf: string | null
          ocorrencia_entrega_id: string | null
          payload: NonNullable<Json>
          processamento_iniciado_em: string | null
          status: string
          status_baixa: string | null
          status_comprovante: string | null
          tentativas: number
          tipo_entrega: string
          tipo_ocorrencia_id: number
          ultima_tentativa_em: string | null
          validacao_imagem: Json | null
          validado_em: string | null
          validado_portal_em: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "okentrega_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      okentrega_validar_cron: { Args: { p_token: string }; Returns: boolean }
      paralelo_clientes_fontes: { Args: { p_cursor?: string }; Returns: Json }
      paralelo_fontes: {
        Args: { p_cursor?: string; p_fim: string; p_inicio: string }
        Returns: Json
      }
      paralelo_garantir_cliente: {
        Args: { p_cnpj: string; p_nome: string }
        Returns: undefined
      }
      pings_sugestao_coordenada: {
        Args: { p_sugestao_id: string }
        Returns: {
          accuracy: number
          lat: number
          lng: number
          registrado_em: string
        }[]
      }
      pode_agente_gerencial: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      pode_comercial_paralelo: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      pode_gestao_comercial: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      pode_limpar_conferencia: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      pode_sobrescrever_coordenada: {
        Args: {
          origem_atual: Database["public"]["Enums"]["origem_coordenada"]
          origem_nova: Database["public"]["Enums"]["origem_coordenada"]
        }
        Returns: boolean
      }
      pode_ver_ibac: { Args: Record<PropertyKey, never>; Returns: boolean }
      produtos_alerta_m3_confiavel: {
        Args: { p_cnpj?: string; p_dias?: number }
        Returns: {
          cnpj_embarcador: string
          codigo: string
          descricao: string
          motivo: string
          ocorrencias: number
          origem_cadastro: string
          produto_id: string
          qtd_total: number
          razao_social_embarcador: string
          ultima_data: string
          unidade: string
          volume_calculado: boolean
          volume_m3: number
        }[]
      }
      produtos_pendentes_cadastro: {
        Args: { p_cnpj?: string; p_dias?: number }
        Returns: {
          c_prod: string
          cnpj_emitente: string
          ocorrencias: number
          qtd_total: number
          razao_social_emitente: string
          u_com: string
          ultima_data: string
          x_prod: string
        }[]
      }
      promover_admin_temporario: {
        Args: { _dias: number; _user_id: string }
        Returns: undefined
      }
      provisionar_torre_dia: { Args: { p_data?: string }; Returns: Json }
      provisionar_torre_sistema: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      provisionar_torre_veiculo: {
        Args: { p_veiculo_id: string }
        Returns: Json
      }
      purgar_etiquetas_entregues: { Args: { _lote?: number }; Returns: number }
      registrar_canhoto_pendente: {
        Args: { p_baixa_id: string; p_motivo: string; p_obs?: string }
        Returns: undefined
      }
      registrar_canhoto_recuperado: {
        Args: {
          p_baixa_id: string
          p_foto_path: string
          p_foto_recibo_path?: string
        }
        Returns: undefined
      }
      registrar_chegada_cd_manual: {
        Args: { p_nf_id: string; p_observacao?: string }
        Returns: Json
      }
      registrar_divergencia_cliente: {
        Args: {
          p_c_prod: string
          p_carga_id: string
          p_embarcador: string
          p_fotos: string[]
          p_nf_id: string
          p_observacao: string
          p_qtd_recebida: number
          p_quantidade: number
          p_retorno_cd: string
          p_status: string
          p_x_prod: string
        }
        Returns: Json
      }
      registrar_divergencia_recebimento: {
        Args: {
          p_c_prod: string
          p_fotos: string[]
          p_nf_id: string
          p_observacao: string
          p_quantidade: number
          p_tipo: string
        }
        Returns: Json
      }
      registrar_sobra_recebimento: {
        Args: {
          p_c_prod: string
          p_carga_id: string
          p_embarcador: string
          p_fotos: string[]
          p_observacao: string
          p_quantidade: number
          p_x_prod: string
        }
        Returns: Json
      }
      rejeitar_sugestao_coordenada: {
        Args: { p_motivo: string; p_sugestao_id: string }
        Returns: undefined
      }
      relatorio_periodo: {
        Args: {
          p_cidade?: string
          p_destinatario?: string
          p_dimensao?: string
          p_embarcador?: string
          p_fim: string
          p_inicio: string
          p_placa?: string
          p_uf?: string
        }
        Returns: {
          caixas: number
          cargas: number
          densidade: number
          destinatarios: number
          dimensao: string
          entregues: number
          nfs: number
          pendentes: number
          peso_kg: number
          recusados: number
          volume_m3: number
        }[]
      }
      resolver_endereco_operacional: {
        Args: { _destinatario_id: string }
        Returns: {
          confianca: number
          endereco_id: string
          latitude: number
          longitude: number
          origem: Database["public"]["Enums"]["origem_coordenada"]
          tipo: Database["public"]["Enums"]["tipo_endereco"]
        }[]
      }
      resolver_sla_tarifa: {
        Args: {
          p_data?: string
          p_embarcador_id: string
          p_municipio: string
          p_uf: string
        }
        Returns: {
          adicional_cte: number
          advalorem_percentual: number
          frete_minimo: number
          gris_percentual: number
          pedagio_por_100kg: number
          prazo_dias_uteis: number
          regiao_id: string
          regiao_nome: string
          tarifa_fixa: number
          tarifa_por_ton: number
        }[]
      }
      reter_logs_tecnicos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reverter_admins_expirados: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      revogar_admin_temporario: {
        Args: { _user_id: string }
        Returns: undefined
      }
      rota_baixa_aderencia: {
        Args: { _min_pings?: number; _monitoramento_rota_id: string }
        Returns: boolean
      }
      sincronizar_rota_torre_veiculo: {
        Args: { p_veiculo_id: string }
        Returns: Json
      }
      siriuslog_plano: {
        Args: {
          p_ate: string
          p_de: string
          p_excluir_concluidas?: boolean
          p_nfs?: string[]
        }
        Returns: {
          baixa_entregue: string
          carga_status: string
          carga_updated: string
          data_rot: string
          numero_nf: string
          previsao: string
          previsao_origem: string
        }[]
      }
      tracking_pandurata_e_dia_util: {
        Args: { p_data: string }
        Returns: boolean
      }
      tracking_pandurata_iniciar_rodada: {
        Args: { p_modo: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "operador"
      label_status:
        | "pendente"
        | "conferido_interno"
        | "conferido"
        | "divergencia"
      load_status: "aberta" | "fechada" | "em_rota" | "entregue" | "expedida"
      origem_coordenada:
        | "manual"
        | "google_places_nome"
        | "google_geocode"
        | "brasilapi_cep"
        | "nominatim"
        | "baixa_motorista"
        | "legado_desconhecido"
        | "google_geocode_rooftop"
        | "google_geocode_range"
        | "dwell_factual_aprovado"
        | "amostra_insuficiente"
        | "dwell_factual_sugerido"
      tipo_endereco: "fiscal" | "entrega" | "doca" | "coleta"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "operador"],
      label_status: [
        "pendente",
        "conferido_interno",
        "conferido",
        "divergencia",
      ],
      load_status: ["aberta", "fechada", "em_rota", "entregue", "expedida"],
      origem_coordenada: [
        "manual",
        "google_places_nome",
        "google_geocode",
        "brasilapi_cep",
        "nominatim",
        "baixa_motorista",
        "legado_desconhecido",
        "google_geocode_rooftop",
        "google_geocode_range",
        "dwell_factual_aprovado",
        "amostra_insuficiente",
        "dwell_factual_sugerido",
      ],
      tipo_endereco: ["fiscal", "entrega", "doca", "coleta"],
    },
  },
} as const
