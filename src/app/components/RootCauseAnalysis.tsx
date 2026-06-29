import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Plus, X, ChevronRight } from 'lucide-react';

interface RCAProps {
  incidentId: string;
  onSave: (data: RCAData) => void;
}

export interface RCAData {
  method: '5-why' | 'fishbone' | 'bowtie';
  fiveWhys?: { question: string; answer: string }[];
  fishbone?: {
    people?: string[];
    method?: string[];
    machine?: string[];
    material?: string[];
    environment?: string[];
    measurement?: string[];
  };
  rootCause: string;
  correctiveActions: string;
  preventiveActions: string;
  investigationTeam: string[];
}

export function RootCauseAnalysis({ incidentId, onSave }: RCAProps) {
  const [method, setMethod] = useState<'5-why' | 'fishbone' | 'bowtie'>('5-why');
  const [fiveWhys, setFiveWhys] = useState<{ question: string; answer: string }[]>([
    { question: 'Tại sao sự cố xảy ra?', answer: '' },
  ]);
  const [fishbone, setFishbone] = useState({
    people: [''],
    method: [''],
    machine: [''],
    material: [''],
    environment: [''],
    measurement: [''],
  });
  const [rootCause, setRootCause] = useState('');
  const [correctiveActions, setCorrectiveActions] = useState('');
  const [preventiveActions, setPreventiveActions] = useState('');
  const [teamMember, setTeamMember] = useState('');
  const [investigationTeam, setInvestigationTeam] = useState<string[]>([]);

  const handleAddWhy = () => {
    if (fiveWhys.length < 5) {
      setFiveWhys([...fiveWhys, { question: `Tại sao ${fiveWhys.length + 1}?`, answer: '' }]);
    }
  };

  const handleUpdateWhy = (index: number, answer: string) => {
    const updated = [...fiveWhys];
    updated[index].answer = answer;
    setFiveWhys(updated);
  };

  const handleRemoveWhy = (index: number) => {
    if (fiveWhys.length > 1) {
      setFiveWhys(fiveWhys.filter((_, i) => i !== index));
    }
  };

  const handleAddFishboneItem = (category: keyof typeof fishbone) => {
    setFishbone({
      ...fishbone,
      [category]: [...fishbone[category], ''],
    });
  };

  const handleUpdateFishboneItem = (category: keyof typeof fishbone, index: number, value: string) => {
    const updated = [...fishbone[category]];
    updated[index] = value;
    setFishbone({
      ...fishbone,
      [category]: updated,
    });
  };

  const handleRemoveFishboneItem = (category: keyof typeof fishbone, index: number) => {
    setFishbone({
      ...fishbone,
      [category]: fishbone[category].filter((_, i) => i !== index),
    });
  };

  const handleAddTeamMember = () => {
    if (teamMember.trim()) {
      setInvestigationTeam([...investigationTeam, teamMember.trim()]);
      setTeamMember('');
    }
  };

  const handleRemoveTeamMember = (index: number) => {
    setInvestigationTeam(investigationTeam.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave({
      method,
      fiveWhys: method === '5-why' ? fiveWhys : undefined,
      fishbone: method === 'fishbone' ? fishbone : undefined,
      rootCause,
      correctiveActions,
      preventiveActions,
      investigationTeam,
    });
  };

  const fishboneCategories = [
    { key: 'people' as const, label: 'Con người (People)', color: 'bg-blue-50 border-blue-200' },
    { key: 'method' as const, label: 'Phương pháp (Method)', color: 'bg-green-50 border-green-200' },
    { key: 'machine' as const, label: 'Máy móc (Machine)', color: 'bg-yellow-50 border-yellow-200' },
    { key: 'material' as const, label: 'Nguyên liệu (Material)', color: 'bg-purple-50 border-purple-200' },
    { key: 'environment' as const, label: 'Môi trường (Environment)', color: 'bg-orange-50 border-orange-200' },
    { key: 'measurement' as const, label: 'Đo lường (Measurement)', color: 'bg-pink-50 border-pink-200' },
  ];

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4">Đoàn điều tra</h3>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={teamMember}
              onChange={(e) => setTeamMember(e.target.value)}
              placeholder="Nhập tên thành viên đoàn điều tra"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTeamMember())}
            />
            <Button type="button" onClick={handleAddTeamMember}>
              <Plus className="w-4 h-4 mr-2" />
              Thêm
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {investigationTeam.map((member, index) => (
              <div key={index} className="flex items-center gap-2 bg-primary/10 px-3 py-2 rounded">
                <span>{member}</span>
                <button type="button" onClick={() => handleRemoveTeamMember(index)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Phương pháp phân tích</h3>
        <div className="flex gap-3 mb-6">
          <button
            type="button"
            onClick={() => setMethod('5-why')}
            className={`px-4 py-2 rounded-md transition-colors ${
              method === '5-why'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            5-Why
          </button>
          <button
            type="button"
            onClick={() => setMethod('fishbone')}
            className={`px-4 py-2 rounded-md transition-colors ${
              method === 'fishbone'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Fishbone (Xương cá)
          </button>
          <button
            type="button"
            onClick={() => setMethod('bowtie')}
            className={`px-4 py-2 rounded-md transition-colors ${
              method === 'bowtie'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Bowtie
          </button>
        </div>

        {method === '5-why' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Phương pháp 5-Why giúp đào sâu tìm nguyên nhân gốc rễ bằng cách liên tục hỏi "Tại sao?"
            </p>
            {fiveWhys.map((why, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>{why.question}</Label>
                    <Textarea
                      value={why.answer}
                      onChange={(e) => handleUpdateWhy(index, e.target.value)}
                      placeholder="Nhập câu trả lời..."
                      rows={2}
                    />
                  </div>
                  {fiveWhys.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveWhy(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                {index < fiveWhys.length - 1 && (
                  <div className="ml-4">
                    <ChevronRight className="w-6 h-6 text-muted-foreground rotate-90" />
                  </div>
                )}
              </div>
            ))}
            {fiveWhys.length < 5 && (
              <Button type="button" variant="outline" onClick={handleAddWhy}>
                <Plus className="w-4 h-4 mr-2" />
                Thêm câu hỏi "Tại sao?"
              </Button>
            )}
          </div>
        )}

        {method === 'fishbone' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Sơ đồ xương cá (Ishikawa) phân tích nguyên nhân theo 6 nhóm chính: 6M
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fishboneCategories.map((category) => (
                <Card key={category.key} className={`p-4 ${category.color}`}>
                  <h4 className="mb-3">{category.label}</h4>
                  <div className="space-y-2">
                    {fishbone[category.key].map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={item}
                          onChange={(e) => handleUpdateFishboneItem(category.key, index, e.target.value)}
                          placeholder={`Nhập nguyên nhân...`}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFishboneItem(category.key, index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddFishboneItem(category.key)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {method === 'bowtie' && (
          <div className="p-8 bg-muted rounded-lg text-center">
            <p className="text-muted-foreground">
              Công cụ phân tích Bowtie đang được phát triển
            </p>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Kết luận điều tra</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rootCause">Nguyên nhân gốc rễ (Root Cause)</Label>
            <Textarea
              id="rootCause"
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              placeholder="Nhập kết luận về nguyên nhân gốc rễ của sự cố..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="correctiveActions">Hành động khắc phục (Corrective Actions)</Label>
            <Textarea
              id="correctiveActions"
              value={correctiveActions}
              onChange={(e) => setCorrectiveActions(e.target.value)}
              placeholder="Các hành động để khắc phục sự cố đã xảy ra..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preventiveActions">Hành động phòng ngừa (Preventive Actions)</Label>
            <Textarea
              id="preventiveActions"
              value={preventiveActions}
              onChange={(e) => setPreventiveActions(e.target.value)}
              placeholder="Các biện pháp để ngăn ngừa sự cố tương tự xảy ra trong tương lai..."
              rows={4}
            />
          </div>
        </div>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline">
          Hủy
        </Button>
        <Button type="button" onClick={handleSave}>
          Lưu kết quả điều tra
        </Button>
      </div>
    </div>
  );
}
