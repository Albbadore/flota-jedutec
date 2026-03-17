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
      registros_asistencia: {
        Row: {
          ausente: boolean
          created_at: string
          empresa: string | null
          es_trabajador_propio: boolean
          fecha: string
          id: string
          nombre_manual: string | null
          tarea: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id: string | null
          trabajador_propio_id: string | null
        }
        Insert: {
          ausente?: boolean
          created_at?: string
          empresa?: string | null
          es_trabajador_propio?: boolean
          fecha?: string
          id?: string
          nombre_manual?: string | null
          tarea?: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id?: string | null
          trabajador_propio_id?: string | null
        }
        Update: {
          ausente?: boolean
          created_at?: string
          empresa?: string | null
          es_trabajador_propio?: boolean
          fecha?: string
          id?: string
          nombre_manual?: string | null
          tarea?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id?: string | null
          trabajador_propio_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registros_asistencia_trabajador_externo_id_fkey"
            columns: ["trabajador_externo_id"]
            isOneToOne: false
            referencedRelation: "trabajadores_externos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_asistencia_trabajador_propio_id_fkey"
            columns: ["trabajador_propio_id"]
            isOneToOne: false
            referencedRelation: "trabajadores_propios"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajadores_externos: {
        Row: {
          created_at: string
          empresa: string
          id: string
          nombre: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Insert: {
          created_at?: string
          empresa: string
          id?: string
          nombre: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Update: {
          created_at?: string
          empresa?: string
          id?: string
          nombre?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Relationships: []
      }
      trabajadores_propios: {
        Row: {
          created_at: string
          id: string
          nombre: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Insert: {
          created_at?: string
          id?: string
          nombre: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Relationships: []
      }
      flota_general_albaranes: {
        Row: {
          cantidad: number | null
          cliente_id: string | null
          created_at: string
          descripcion_servicio: string | null
          destino: string | null
          destino_compartido: string | null
          direccion_cargador: string | null
          direccion_cliente: string | null
          direccion_destinatario: string | null
          dni_conductor: string | null
          enviado: boolean
          fecha_albaran: string
          firma_base64: string | null
          firmado: boolean
          horas_espera: number | null
          id: string
          kg_transportados: number | null
          material: string | null
          matricula_camion: string | null
          nif_cargador: string | null
          nif_cliente: string | null
          nif_destinatario: string | null
          nombre_cargador: string | null
          nombre_conductor: string | null
          nombre_destinatario: string | null
          numero_albaran: string
          obra_id: string | null
          observaciones: string | null
          origen: string | null
          origen_compartido: string | null
          unidades: string | null
        }
        Insert: {
          cantidad?: number | null
          cliente_id?: string | null
          created_at?: string
          descripcion_servicio?: string | null
          destino?: string | null
          destino_compartido?: string | null
          direccion_cargador?: string | null
          direccion_cliente?: string | null
          direccion_destinatario?: string | null
          dni_conductor?: string | null
          enviado?: boolean
          fecha_albaran?: string
          firma_base64?: string | null
          firmado?: boolean
          horas_espera?: number | null
          id?: string
          kg_transportados?: number | null
          material?: string | null
          matricula_camion?: string | null
          nif_cargador?: string | null
          nif_cliente?: string | null
          nif_destinatario?: string | null
          nombre_cargador?: string | null
          nombre_conductor?: string | null
          nombre_destinatario?: string | null
          numero_albaran?: string
          obra_id?: string | null
          observaciones?: string | null
          origen?: string | null
          origen_compartido?: string | null
          unidades?: string | null
        }
        Update: {
          cantidad?: number | null
          cliente_id?: string | null
          created_at?: string
          descripcion_servicio?: string | null
          destino?: string | null
          destino_compartido?: string | null
          direccion_cargador?: string | null
          direccion_cliente?: string | null
          direccion_destinatario?: string | null
          dni_conductor?: string | null
          enviado?: boolean
          fecha_albaran?: string
          firma_base64?: string | null
          firmado?: boolean
          horas_espera?: number | null
          id?: string
          kg_transportados?: number | null
          material?: string | null
          matricula_camion?: string | null
          nif_cargador?: string | null
          nif_cliente?: string | null
          nif_destinatario?: string | null
          nombre_cargador?: string | null
          nombre_conductor?: string | null
          nombre_destinatario?: string | null
          numero_albaran?: string
          obra_id?: string | null
          observaciones?: string | null
          origen?: string | null
          origen_compartido?: string | null
          unidades?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flota_general_albaranes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "flota_general_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flota_general_albaranes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "flota_general_obras"
            referencedColumns: ["id"]
          },
        ]
      }
      flota_general_catalogo: {
        Row: {
          created_at: string
          id: string
          tipo: string
          valor: string
        }
        Insert: {
          created_at?: string
          id?: string
          tipo: string
          valor: string
        }
        Update: {
          created_at?: string
          id?: string
          tipo?: string
          valor?: string
        }
        Relationships: []
      }
      flota_general_clientes: {
        Row: {
          cif: string | null
          created_at: string
          direccion: string | null
          email: string | null
          id: string
          nombre: string
          telefono: string | null
        }
        Insert: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          id?: string
          nombre: string
          telefono?: string | null
        }
        Update: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          id?: string
          nombre?: string
          telefono?: string | null
        }
        Relationships: []
      }
      flota_general_factura_lineas: {
        Row: {
          albaran_id: string
          cantidad: number
          created_at: string
          descripcion: string
          es_hora_espera: boolean
          factura_id: string
          id: string
          importe: number
          precio_unitario: number
        }
        Insert: {
          albaran_id: string
          cantidad?: number
          created_at?: string
          descripcion: string
          es_hora_espera?: boolean
          factura_id: string
          id?: string
          importe?: number
          precio_unitario?: number
        }
        Update: {
          albaran_id?: string
          cantidad?: number
          created_at?: string
          descripcion?: string
          es_hora_espera?: boolean
          factura_id?: string
          id?: string
          importe?: number
          precio_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "flota_general_factura_lineas_factura_id_fkey"
            columns: ["factura_id"]
            isOneToOne: false
            referencedRelation: "flota_general_facturas"
            referencedColumns: ["id"]
          },
        ]
      }
      flota_general_facturas: {
        Row: {
          anio: number
          base_imponible: number
          cliente_id: string
          created_at: string
          id: string
          iva_importe: number
          iva_porcentaje: number
          mes: number
          numero_factura: string
          total: number
        }
        Insert: {
          anio: number
          base_imponible?: number
          cliente_id: string
          created_at?: string
          id?: string
          iva_importe?: number
          iva_porcentaje?: number
          mes: number
          numero_factura: string
          total?: number
        }
        Update: {
          anio?: number
          base_imponible?: number
          cliente_id?: string
          created_at?: string
          id?: string
          iva_importe?: number
          iva_porcentaje?: number
          mes?: number
          numero_factura?: string
          total?: number
        }
        Relationships: []
      }
      flota_general_mantenimientos: {
        Row: {
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
          km: number | null
          proxima_fecha: string | null
          tipo: string
          tipo_revision: string | null
          vehiculo_id: string
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          fecha: string
          id?: string
          km?: number | null
          proxima_fecha?: string | null
          tipo: string
          tipo_revision?: string | null
          vehiculo_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          km?: number | null
          proxima_fecha?: string | null
          tipo?: string
          tipo_revision?: string | null
          vehiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flota_general_mantenimientos_vehiculo_id_fkey"
            columns: ["vehiculo_id"]
            isOneToOne: false
            referencedRelation: "flota_general_vehiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      flota_general_obras: {
        Row: {
          cliente_id: string
          codigo_oferta: string | null
          created_at: string
          direccion: string | null
          email_contacto: string | null
          id: string
          nombre: string
        }
        Insert: {
          cliente_id: string
          codigo_oferta?: string | null
          created_at?: string
          direccion?: string | null
          email_contacto?: string | null
          id?: string
          nombre: string
        }
        Update: {
          cliente_id?: string
          codigo_oferta?: string | null
          created_at?: string
          direccion?: string | null
          email_contacto?: string | null
          id?: string
          nombre?: string
        }
        Relationships: [
          {
            foreignKeyName: "flota_general_obras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "flota_general_clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      flota_general_precios: {
        Row: {
          created_at: string
          destino: string
          id: string
          origen: string
          precio: number
          precio_compartido: number | null
          precio_hora_espera: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          destino: string
          id?: string
          origen: string
          precio: number
          precio_compartido?: number | null
          precio_hora_espera?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          destino?: string
          id?: string
          origen?: string
          precio?: number
          precio_compartido?: number | null
          precio_hora_espera?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      flota_general_registros_asistencia: {
        Row: {
          ausente: boolean
          created_at: string
          empresa: string | null
          es_trabajador_propio: boolean
          fecha: string
          id: string
          nombre_manual: string | null
          tarea: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id: string | null
          trabajador_propio_id: string | null
        }
        Insert: {
          ausente?: boolean
          created_at?: string
          empresa?: string | null
          es_trabajador_propio?: boolean
          fecha?: string
          id?: string
          nombre_manual?: string | null
          tarea?: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id?: string | null
          trabajador_propio_id?: string | null
        }
        Update: {
          ausente?: boolean
          created_at?: string
          empresa?: string | null
          es_trabajador_propio?: boolean
          fecha?: string
          id?: string
          nombre_manual?: string | null
          tarea?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
          trabajador_externo_id?: string | null
          trabajador_propio_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flota_general_registros_asistencia_trabajador_externo_id_fkey"
            columns: ["trabajador_externo_id"]
            isOneToOne: false
            referencedRelation: "flota_general_trabajadores_externos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flota_general_registros_asistencia_trabajador_propio_id_fkey"
            columns: ["trabajador_propio_id"]
            isOneToOne: false
            referencedRelation: "flota_general_trabajadores_propios"
            referencedColumns: ["id"]
          },
        ]
      }
      flota_general_tipos_revision_custom: {
        Row: {
          created_at: string
          id: string
          nombre: string
        }
        Insert: {
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      flota_general_tipos_vehiculo_custom: {
        Row: {
          created_at: string
          id: string
          nombre: string
        }
        Insert: {
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      flota_general_trabajadores_externos: {
        Row: {
          created_at: string
          empresa: string
          id: string
          nombre: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Insert: {
          created_at?: string
          empresa: string
          id?: string
          nombre: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Update: {
          created_at?: string
          empresa?: string
          id?: string
          nombre?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Relationships: []
      }
      flota_general_trabajadores_propios: {
        Row: {
          created_at: string
          id: string
          nombre: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Insert: {
          created_at?: string
          id?: string
          nombre: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_trabajador"]
        }
        Relationships: []
      }
      flota_general_vehiculos: {
        Row: {
          created_at: string
          id: string
          km_actuales: number
          matricula: string
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          km_actuales?: number
          matricula: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          km_actuales?: number
          matricula?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_albaran_number: { Args: never; Returns: string }
      generate_factura_number: { Args: { p_anio: number }; Returns: string }
    }
    Enums: {
      tipo_trabajador:
        | "peon"
        | "tecnico"
        | "oficial_1"
        | "oficial_2"
        | "oficial_3"
        | "gruista"
        | "visita"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      tipo_trabajador: [
        "peon",
        "tecnico",
        "oficial_1",
        "oficial_2",
        "oficial_3",
        "gruista",
        "visita",
      ],
    },
  },
} as const
